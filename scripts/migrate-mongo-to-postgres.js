#!/usr/bin/env node

/**
 * Migration Script: MongoDB → PostgreSQL
 * 
 * Migrates data from MongoDB to PostgreSQL using Drizzle ORM
 * Preserves relationships and converts data types appropriately
 */

require('dotenv').config();
const mongoose = require('mongoose');
const { Pool } = require('@neondatabase/serverless');
const ws = require('ws');

// Set WebSocket constructor for Neon
const { neonConfig } = require('@neondatabase/serverless');
neonConfig.webSocketConstructor = ws;

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/joltcab';

// PostgreSQL connection
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// ID mapping to convert MongoDB ObjectIds to PostgreSQL integers
const idMaps = {
  users: new Map(),
  providers: new Map(),
  trips: new Map(),
  countries: new Map(),
  cities: new Map(),
  admins: new Map(),
  promoCodes: new Map(),
  languages: new Map(),
  emergencyContacts: new Map(),
  userPromoUsed: new Map(),
};

// Utility: Convert MongoDB location array [lng, lat] to separate lat/lng fields
function convertLocation(location) {
  if (!location || !Array.isArray(location) || location.length < 2) {
    return { lat: null, lng: null };
  }
  return {
    lat: location[1], // MongoDB stores [lng, lat], we want lat first
    lng: location[0]
  };
}

// Utility: Convert MongoDB ObjectId to integer (using counter)
let userIdCounter = 1;
let providerIdCounter = 1;
let tripIdCounter = 1;
let countryIdCounter = 1;
let cityIdCounter = 1;

function getOrCreateId(collection, mongoId) {
  if (!mongoId) return null;
  
  const mongoIdStr = mongoId.toString();
  
  if (idMaps[collection].has(mongoIdStr)) {
    return idMaps[collection].get(mongoIdStr);
  }
  
  let newId;
  switch(collection) {
    case 'users':
      newId = userIdCounter++;
      break;
    case 'providers':
      newId = providerIdCounter++;
      break;
    case 'trips':
      newId = tripIdCounter++;
      break;
    case 'countries':
      newId = countryIdCounter++;
      break;
    case 'cities':
      newId = cityIdCounter++;
      break;
    default:
      newId = idMaps[collection].size + 1;
  }
  
  idMaps[collection].set(mongoIdStr, newId);
  return newId;
}

// ============================================
// MIGRATION FUNCTIONS
// ============================================

async function migrateCountries() {
  console.log('\n📍 Migrating Countries...');
  
  const Country = mongoose.model('country');
  const countries = await Country.find({}).lean();
  
  console.log(`Found ${countries.length} countries in MongoDB`);
  
  for (const country of countries) {
    const pgId = getOrCreateId('countries', country._id);
    
    await pool.query(`
      INSERT INTO countries (
        id, countryname, countrycode, alpha2, currency, flag_url,
        currencycode, currencysign, countrytimezone, country_all_timezone,
        countryphonecode, is_business, referral_bonus_to_user,
        bonus_to_providerreferral, referral_bonus_to_provider,
        bonus_to_userreferral, phone_number_min_length, phone_number_length,
        is_referral, userreferral, is_provider_referral, providerreferral,
        default_selected, is_auto_transfer, auto_transfer_day,
        daily_cron_date, created_at, updated_at
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15,
        $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28
      ) ON CONFLICT (id) DO NOTHING
    `, [
      pgId,
      country.countryname || '',
      country.countrycode || '',
      country.alpha2 || '',
      country.currency || '',
      country.flag_url || '',
      country.currencycode || '',
      country.currencysign || '',
      country.countrytimezone || '',
      JSON.stringify(country.country_all_timezone || []),
      country.countryphonecode ?? '',
      country.isBusiness ?? 1,
      country.referral_bonus_to_user ?? 0,
      country.bonus_to_providerreferral ?? 0,
      country.referral_bonus_to_provider ?? 0,
      country.bonus_to_userreferral ?? 0,
      country.phone_number_min_length ?? 8,
      country.phone_number_length ?? 10,
      country.is_referral ?? true,
      country.userreferral ?? 0,
      country.is_provider_referral ?? true,
      country.providerreferral ?? 0,
      country.default_selected ?? false,
      country.is_auto_transfer ?? true,
      country.auto_transfer_day ?? 7,
      country.daily_cron_date || null,
      country.created_at || new Date(),
      country.updated_at || new Date()
    ]);
  }
  
  console.log(`✅ Migrated ${countries.length} countries`);
}

async function migrateCities() {
  console.log('\n🏙️  Migrating Cities...');
  
  const City = mongoose.model('city');
  const cities = await City.find({}).lean();
  
  console.log(`Found ${cities.length} cities in MongoDB`);
  
  for (const city of cities) {
    const pgId = getOrCreateId('cities', city._id);
    const countryId = getOrCreateId('countries', city.countryid);
    
    const cityLatLong = convertLocation(city.cityLatLong);
    
    await pool.query(`
      INSERT INTO cities (
        id, country_id, countryname, full_cityname, timezone, cityname,
        is_use_city_boundary, city_locations, payment_gateway, unit,
        is_payment_mode_cash, is_payment_mode_card, is_promo_apply_for_cash,
        is_promo_apply_for_card, is_business, airport_business, city_business,
        zone_business, is_country_business, destination_city, citycode,
        city_lat_long_lat, city_lat_long_lng, city_radius,
        is_ask_user_for_fixed_fare,
        provider_min_wallet_amount_set_for_received_cash_request,
        is_check_provider_wallet_amount_for_received_cash_request,
        is_provider_earning_set_in_wallet_on_cash_payment,
        is_provider_earning_set_in_wallet_on_other_payment,
        daily_cron_date, created_at, updated_at
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15,
        $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28,
        $29, $30, $31, $32
      ) ON CONFLICT (id) DO NOTHING
    `, [
      pgId,
      countryId,
      city.countryname || '',
      city.full_cityname || '',
      city.timezone || '',
      city.cityname ?? '',
      city.is_use_city_boundary ?? false,
      JSON.stringify(city.city_locations ?? []),
      JSON.stringify(city.payment_gateway ?? []),
      city.unit ?? 1,
      city.is_payment_mode_cash ?? 1,
      city.is_payment_mode_card ?? 1,
      city.isPromoApplyForCash ?? 1,
      city.isPromoApplyForCard ?? 1,
      city.isBusiness ?? 1,
      city.airport_business ?? 1,
      city.city_business ?? 1,
      city.zone_business ?? 1,
      city.isCountryBusiness ?? 1,
      JSON.stringify(city.destination_city ?? []),
      city.citycode ?? '',
      cityLatLong.lat,
      cityLatLong.lng,
      city.cityRadius ?? 50,
      city.is_ask_user_for_fixed_fare ?? false,
      city.provider_min_wallet_amount_set_for_received_cash_request ?? 0,
      city.is_check_provider_wallet_amount_for_received_cash_request ?? false,
      city.is_provider_earning_set_in_wallet_on_cash_payment ?? false,
      city.is_provider_earning_set_in_wallet_on_other_payment ?? false,
      city.daily_cron_date || null,
      city.created_at || new Date(),
      city.updated_at || new Date()
    ]);
  }
  
  console.log(`✅ Migrated ${cities.length} cities`);
}

async function migrateUsers() {
  console.log('\n👤 Migrating Users...');
  
  const User = mongoose.model('user');
  const users = await User.find({}).lean();
  
  console.log(`Found ${users.length} users in MongoDB`);
  
  for (const user of users) {
    const pgId = getOrCreateId('users', user._id);
    
    const homeLocation = convertLocation(user.home_location);
    const workLocation = convertLocation(user.work_location);
    
    await pool.query(`
      INSERT INTO users (
        id, unique_id, user_type, first_name, last_name, email,
        country_phone_code, phone, gender, token, password, picture,
        device_token, device_type, bio, address, zipcode,
        social_unique_id, login_by, device_timezone, city,
        is_document_uploaded, is_referral, country, total_referrals,
        refferal_credit, wallet, wallet_currency_code, is_use_wallet,
        is_approved, promo_count, home_address, work_address,
        home_location_lat, home_location_lng, work_location_lat,
        work_location_lng, total_request, completed_request,
        cancelled_request, app_version, referral_code, rate, rate_count,
        created_at, updated_at
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15,
        $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28,
        $29, $30, $31, $32, $33, $34, $35, $36, $37, $38, $39, $40, $41,
        $42, $43, $44, $45
      ) ON CONFLICT (id) DO NOTHING
    `, [
      pgId,
      user.unique_id ?? pgId,
      user.user_type ?? 0,
      user.first_name ?? '',
      user.last_name ?? '',
      user.email ?? '',
      user.country_phone_code ?? '',
      user.phone ?? '',
      user.gender ?? '',
      user.token ?? '',
      user.password ?? '',
      user.picture ?? '',
      user.device_token ?? '',
      user.device_type ?? '',
      user.bio ?? '',
      user.address ?? '',
      user.zipcode ?? '',
      user.social_unique_id ?? '',
      user.login_by ?? 'manual',
      user.device_timezone ?? '',
      user.city ?? '',
      user.is_document_uploaded ?? 1,
      user.is_referral ?? 0,
      user.country ?? '',
      user.total_referrals ?? 0,
      user.refferal_credit ?? 0,
      user.wallet ?? 0,
      user.wallet_currency_code ?? '',
      user.is_use_wallet ?? 0,
      user.is_approved ?? 1,
      user.promo_count ?? 0,
      user.home_address ?? '',
      user.work_address ?? '',
      homeLocation.lat,
      homeLocation.lng,
      workLocation.lat,
      workLocation.lng,
      user.total_request ?? 0,
      user.completed_request ?? 0,
      user.cancelled_request ?? 0,
      user.app_version ?? '',
      user.referral_code ?? '',
      user.rate ?? 0,
      user.rate_count ?? 0,
      user.created_at || new Date(),
      user.updated_at || new Date()
    ]);
  }
  
  console.log(`✅ Migrated ${users.length} users`);
}

async function migrateLanguages() {
  console.log('\n🌐 Migrating Languages...');
  
  const Language = mongoose.model('language');
  const languages = await Language.find({}).lean();
  
  console.log(`Found ${languages.length} languages in MongoDB`);
  
  for (const lang of languages) {
    const pgId = getOrCreateId('languages', lang._id);
    
    await pool.query(`
      INSERT INTO languages (
        id, unique_id, name, code, created_at, updated_at
      ) VALUES (
        $1, $2, $3, $4, $5, $6
      ) ON CONFLICT (id) DO NOTHING
    `, [
      pgId,
      lang.unique_id ?? pgId,
      lang.name ?? '',
      lang.code ?? '',
      lang.created_at || new Date(),
      lang.updated_at || new Date()
    ]);
    
    idMaps.languages.set(lang._id.toString(), pgId);
  }
  
  console.log(`✅ Migrated ${languages.length} languages`);
}

async function migrateEmergencyContacts() {
  console.log('\n🚨 Migrating Emergency Contacts...');
  
  const EmergencyContact = mongoose.model('emergency_contact_detail');
  const contacts = await EmergencyContact.find({}).lean();
  
  console.log(`Found ${contacts.length} emergency contacts in MongoDB`);
  
  for (const contact of contacts) {
    const pgId = getOrCreateId('emergencyContacts', contact._id);
    const userId = getOrCreateId('users', contact.user_id);
    
    if (!userId) {
      console.warn(`⚠️ Skipping emergency contact ${pgId}: user_id not found`);
      continue;
    }
    
    await pool.query(`
      INSERT INTO emergency_contact_details (
        id, user_id, name, phone, is_always_share_ride_detail,
        created_at, updated_at
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7
      ) ON CONFLICT (id) DO NOTHING
    `, [
      pgId,
      userId,
      contact.name ?? '',
      contact.phone ?? '',
      contact.is_always_share_ride_detail ?? 0,
      contact.created_at || new Date(),
      contact.updated_at || new Date()
    ]);
    
    idMaps.emergencyContacts.set(contact._id.toString(), pgId);
  }
  
  console.log(`✅ Migrated ${contacts.length} emergency contacts`);
}

async function migrateUserPromoUsed() {
  console.log('\n🎟️  Migrating User Promo Usage...');
  
  const UserPromoUsed = mongoose.model('user_promo_used');
  const promoUsages = await UserPromoUsed.find({}).lean();
  
  console.log(`Found ${promoUsages.length} promo usages in MongoDB`);
  
  for (const usage of promoUsages) {
    const pgId = getOrCreateId('userPromoUsed', usage._id);
    const userId = getOrCreateId('users', usage.user_id);
    const promoId = getOrCreateId('promoCodes', usage.promo_id);
    const tripId = getOrCreateId('trips', usage.trip_id);
    
    // Skip if user not found (promo and trip can be optional)
    if (!userId) {
      console.warn(`⚠️ Skipping promo usage ${pgId}: user_id not found`);
      continue;
    }
    
    await pool.query(`
      INSERT INTO user_promo_used (
        id, promo_id, promocode, user_id, promo_type, promo_value,
        trip_id, user_used_amount, user_used_amount_in_admin_currency,
        created_at, updated_at
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11
      ) ON CONFLICT (id) DO NOTHING
    `, [
      pgId,
      promoId,
      usage.promocode ?? '',
      userId,
      usage.promo_type,
      usage.promo_value ?? 0,
      tripId,
      usage.user_used_amount ?? 0,
      usage.user_used_amount_in_admin_currency,
      usage.created_at || new Date(),
      usage.updated_at || new Date()
    ]);
    
    idMaps.userPromoUsed.set(usage._id.toString(), pgId);
  }
  
  console.log(`✅ Migrated ${promoUsages.length} promo usages`);
}

// ============================================
// MAIN MIGRATION
// ============================================

async function runMigration() {
  try {
    console.log('🚀 Starting MongoDB → PostgreSQL Migration...\n');
    console.log(`MongoDB: ${MONGODB_URI}`);
    console.log(`PostgreSQL: ${process.env.DATABASE_URL?.slice(0, 50)}...`);
    
    // Connect to MongoDB FIRST
    console.log('\n📡 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ Connected to MongoDB');
    
    // IMPORTANT: Load ALL MongoDB models to register schemas
    // These requires register the schemas with Mongoose
    console.log('\n📋 Loading MongoDB models...');
    require('../app/models/country');
    require('../app/models/city');
    require('../app/models/user');
    require('../app/models/provider');
    require('../app/models/trip');
    require('../app/models/admin');
    require('../app/models/promo_code');
    require('../app/models/reviews');
    require('../app/models/wallet_history');
    require('../app/models/payment_transaction');
    require('../app/models/languages');
    require('../app/models/emergency_contact_detail');
    require('../app/models/user_promo_used');
    console.log('✅ MongoDB models loaded');
    
    // Test PostgreSQL connection
    console.log('\n📡 Testing PostgreSQL connection...');
    await pool.query('SELECT NOW()');
    console.log('✅ Connected to PostgreSQL');
    
    // Run migrations in order (respecting foreign keys)
    await migrateCountries();
    await migrateCities();
    await migrateUsers();
    
    // Migrate new Phase 2 tables
    await migrateLanguages();
    await migrateEmergencyContacts();
    // await migrateUserPromoUsed(); // Requires promoCodes migration first
    
    // TODO: Add more migrations
    // await migrateProviders();
    // await migrateTrips();
    // await migrateAdmins();
    // await migratePromoCodes();
    // await migrateReviews();
    // await migrateWalletHistory();
    // await migratePaymentTransactions();
    
    // Reset PostgreSQL sequences to prevent ID conflicts
    console.log('\n🔧 Resetting PostgreSQL sequences...');
    
    if (idMaps.countries.size > 0) {
      await pool.query(`SELECT setval('countries_id_seq', (SELECT MAX(id) FROM countries))`);
    }
    if (idMaps.cities.size > 0) {
      await pool.query(`SELECT setval('cities_id_seq', (SELECT MAX(id) FROM cities))`);
    }
    if (idMaps.users.size > 0) {
      await pool.query(`SELECT setval('users_id_seq', (SELECT MAX(id) FROM users))`);
      await pool.query(`SELECT setval('users_unique_id_seq', (SELECT MAX(unique_id) FROM users))`);
    }
    if (idMaps.providers.size > 0) {
      await pool.query(`SELECT setval('providers_id_seq', (SELECT MAX(id) FROM providers))`);
      await pool.query(`SELECT setval('providers_unique_id_seq', (SELECT MAX(unique_id) FROM providers))`);
    }
    if (idMaps.trips.size > 0) {
      await pool.query(`SELECT setval('trips_id_seq', (SELECT MAX(id) FROM trips))`);
      await pool.query(`SELECT setval('trips_unique_id_seq', (SELECT MAX(unique_id) FROM trips))`);
    }
    
    console.log('✅ Sequences reset successfully');
    
    console.log('\n🎉 Migration completed successfully!');
    console.log('\n📊 Migration Summary:');
    console.log(`  - Countries: ${idMaps.countries.size}`);
    console.log(`  - Cities: ${idMaps.cities.size}`);
    console.log(`  - Users: ${idMaps.users.size}`);
    console.log(`  - Languages: ${idMaps.languages.size}`);
    console.log(`  - Emergency Contacts: ${idMaps.emergencyContacts.size}`);
    console.log(`  - User Promo Used: ${idMaps.userPromoUsed.size}`);
    
  } catch (error) {
    console.error('\n❌ Migration failed:', error);
    throw error;
  } finally {
    await mongoose.disconnect();
    await pool.end();
    console.log('\n👋 Disconnected from databases');
  }
}

// Run migration if called directly
if (require.main === module) {
  runMigration()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

module.exports = { runMigration };
