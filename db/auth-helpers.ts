/**
 * Authentication Helper Functions - PostgreSQL with Drizzle ORM
 * 
 * Provides reusable authentication queries for users, providers, and admins.
 * These functions encapsulate common auth operations to gradually migrate
 * from Mongoose to Drizzle without breaking existing code.
 */

import { db } from './index';
import { 
  users, providers, admins, countries, cities, trips, promoCodes, reviews,
  walletHistory, paymentTransactions, serviceTypes, zones, vehicles,
  providerVehicles, surgeHours, tripServices, corporates, hotels, partners,
  dispatchers, bankDetails, transferHistory, languages, userPromoUsed,
  emergencyContactDetails, information, supportTickets, cards, tripLocations
} from './schema';
import { eq, and, or, desc, sql } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

// ============================================
// USER AUTHENTICATION HELPERS
// ============================================

/**
 * Find user by email
 */
export async function findUserByEmail(email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const result = await db
    .select()
    .from(users)
    .where(eq(users.email, normalizedEmail))
    .limit(1);
  
  return result[0] || null;
}

/**
 * Find user by phone number
 */
export async function findUserByPhone(phone: string, countryPhoneCode: string) {
  const result = await db
    .select()
    .from(users)
    .where(
      and(
        eq(users.phone, phone),
        eq(users.countryPhoneCode, countryPhoneCode)
      )
    )
    .limit(1);
  
  return result[0] || null;
}

/**
 * Find user by social unique ID (Google/Facebook)
 */
export async function findUserBySocialId(socialId: string, loginBy: string) {
  const result = await db
    .select()
    .from(users)
    .where(
      and(
        eq(users.socialUniqueId, socialId),
        eq(users.loginBy, loginBy)
      )
    )
    .limit(1);
  
  return result[0] || null;
}

/**
 * Find user by token (for authentication)
 */
export async function findUserByToken(token: string) {
  const result = await db
    .select()
    .from(users)
    .where(eq(users.token, token))
    .limit(1);
  
  return result[0] || null;
}

/**
 * Find user by ID
 */
export async function findUserById(id: number) {
  const result = await db
    .select()
    .from(users)
    .where(eq(users.id, id))
    .limit(1);
  
  return result[0] || null;
}

/**
 * Find user by referral code
 */
export async function findUserByReferralCode(referralCode: string) {
  const result = await db
    .select()
    .from(users)
    .where(eq(users.referralCode, referralCode))
    .limit(1);
  
  return result[0] || null;
}

/**
 * Create new user (registration)
 */
export async function createUser(userData: {
  uniqueId: number;
  firstName: string;
  lastName: string;
  email?: string;
  phone: string;
  countryPhoneCode: string;
  password: string;
  gender?: string;
  city?: string;
  country?: string;
  token: string;
  referralCode: string;
  loginBy?: string;
  socialUniqueId?: string;
  deviceToken?: string;
  deviceType?: string;
  referredBy?: number;
}) {
  const result = await db
    .insert(users)
    .values({
      uniqueId: userData.uniqueId,
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email || '',
      phone: userData.phone,
      countryPhoneCode: userData.countryPhoneCode,
      password: userData.password,
      gender: userData.gender || '',
      city: userData.city || '',
      country: userData.country || '',
      token: userData.token,
      referralCode: userData.referralCode,
      loginBy: userData.loginBy || 'manual',
      socialUniqueId: userData.socialUniqueId || '',
      deviceToken: userData.deviceToken || '',
      deviceType: userData.deviceType || '',
      referredBy: userData.referredBy || null,
      isApproved: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    .returning();
  
  return result[0];
}

/**
 * Update user token (for session management)
 */
export async function updateUserToken(userId: number, token: string) {
  const result = await db
    .update(users)
    .set({ 
      token,
      updatedAt: new Date() 
    })
    .where(eq(users.id, userId))
    .returning();
  
  return result[0];
}

/**
 * Update user device info
 */
export async function updateUserDevice(userId: number, deviceToken: string, deviceType: string) {
  const result = await db
    .update(users)
    .set({ 
      deviceToken,
      deviceType,
      updatedAt: new Date() 
    })
    .where(eq(users.id, userId))
    .returning();
  
  return result[0];
}

// ============================================
// PROVIDER AUTHENTICATION HELPERS
// ============================================

/**
 * Find provider by email
 */
export async function findProviderByEmail(email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const result = await db
    .select()
    .from(providers)
    .where(eq(providers.email, normalizedEmail))
    .limit(1);
  
  return result[0] || null;
}

/**
 * Find provider by phone number
 */
export async function findProviderByPhone(phone: string, countryPhoneCode: string) {
  const result = await db
    .select()
    .from(providers)
    .where(
      and(
        eq(providers.phone, phone),
        eq(providers.countryPhoneCode, countryPhoneCode)
      )
    )
    .limit(1);
  
  return result[0] || null;
}

/**
 * Find provider by social unique ID (Google/Facebook)
 */
export async function findProviderBySocialId(socialId: string, loginBy: string) {
  const result = await db
    .select()
    .from(providers)
    .where(
      and(
        eq(providers.socialUniqueId, socialId),
        eq(providers.loginBy, loginBy)
      )
    )
    .limit(1);
  
  return result[0] || null;
}

/**
 * Find provider by token
 */
export async function findProviderByToken(token: string) {
  const result = await db
    .select()
    .from(providers)
    .where(eq(providers.token, token))
    .limit(1);
  
  return result[0] || null;
}

/**
 * Find provider by ID
 */
export async function findProviderById(id: number) {
  const result = await db
    .select()
    .from(providers)
    .where(eq(providers.id, id))
    .limit(1);
  
  return result[0] || null;
}

/**
 * Update provider token (for session management)
 */
export async function updateProviderToken(providerId: number, token: string) {
  const result = await db
    .update(providers)
    .set({ 
      token,
      updatedAt: new Date() 
    })
    .where(eq(providers.id, providerId))
    .returning();
  
  return result[0];
}

/**
 * Update provider device info
 */
export async function updateProviderDevice(providerId: number, deviceToken: string, deviceType: string) {
  const result = await db
    .update(providers)
    .set({ 
      deviceToken,
      deviceType,
      updatedAt: new Date() 
    })
    .where(eq(providers.id, providerId))
    .returning();
  
  return result[0];
}

// ============================================
// ADMIN AUTHENTICATION HELPERS
// ============================================

/**
 * Find admin by email
 */
export async function findAdminByEmail(email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const result = await db
    .select()
    .from(admins)
    .where(eq(admins.email, normalizedEmail))
    .limit(1);
  
  return result[0] || null;
}

/**
 * Find admin by username
 */
export async function findAdminByUsername(username: string) {
  const result = await db
    .select()
    .from(admins)
    .where(eq(admins.username, username))
    .limit(1);
  
  return result[0] || null;
}

/**
 * Find admin by token (for session validation)
 */
export async function findAdminByToken(token: string) {
  const result = await db
    .select()
    .from(admins)
    .where(eq(admins.token, token))
    .limit(1);
  
  return result[0] || null;
}

/**
 * Update admin session info
 */
export async function updateAdminSession(adminId: number, ipAddress: string) {
  const result = await db
    .update(admins)
    .set({ 
      lastLoginIp: ipAddress,
      lastLogin: new Date(),
      updatedAt: new Date() 
    })
    .where(eq(admins.id, adminId))
    .returning();
  
  return result[0];
}

// ============================================
// UTILITY HELPERS
// ============================================

/**
 * Generate unique ID for new user/provider
 * CRITICAL: Uses DESC order to get the MAXIMUM uniqueId, preventing duplicates
 */
export async function generateUniqueId(tableName: 'user' | 'provider'): Promise<number> {
  const table = tableName === 'user' ? users : providers;
  
  // Get the max uniqueId by ordering DESC and taking first record
  const result = await db
    .select({ maxId: table.uniqueId })
    .from(table)
    .orderBy(desc(table.uniqueId))
    .limit(1);
  
  if (result.length === 0) {
    return 1000; // Starting unique ID
  }
  
  const maxId = result[0].maxId;
  return (maxId || 1000) + 1;
}

/**
 * Generic function to generate unique ID for ANY table with uniqueId column
 * Used by migration scripts and new record creation
 */
export async function generateUniqueIdForTable(table: any): Promise<number> {
  // Get the max uniqueId by ordering DESC and taking first record
  const result = await db
    .select({ maxId: table.uniqueId })
    .from(table)
    .orderBy(desc(table.uniqueId))
    .limit(1);
  
  if (result.length === 0) {
    return 1000; // Starting unique ID
  }
  
  const maxId = result[0].maxId;
  return (maxId || 1000) + 1;
}

/**
 * Generate secure random token
 */
export function generateToken(length: number = 32): string {
  return crypto.randomBytes(length).toString('hex');
}

/**
 * Generate referral code
 */
export function generateReferralCode(length: number = 8): string {
  return crypto.randomBytes(length).toString('hex').substring(0, length).toUpperCase();
}

/**
 * Hash password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

/**
 * Compare password with hash
 */
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Get country by name
 */
export async function findCountryByName(countryName: string) {
  const result = await db
    .select()
    .from(countries)
    .where(eq(countries.countryname, countryName))
    .limit(1);
  
  return result[0] || null;
}

/**
 * Get city by ID
 */
export async function findCityById(cityId: number) {
  const result = await db
    .select()
    .from(cities)
    .where(eq(cities.id, cityId))
    .limit(1);
  
  return result[0] || null;
}

/**
 * Get city by name
 */
export async function findCityByName(cityName: string) {
  const result = await db
    .select()
    .from(cities)
    .where(eq(cities.cityname, cityName))
    .limit(1);
  
  return result[0] || null;
}

// ============================================
// CARD HELPERS
// ============================================
export async function findDefaultCard(userId: number) {
  const result = await db.select().from(cards)
    .where(and(eq(cards.userId, userId), eq(cards.isDefault, 1)))
    .limit(1);
  return result[0] || null;
}

export async function findCardsByUser(userId: number) {
  return await db.select().from(cards).where(eq(cards.userId, userId));
}

// ============================================
// SERVICE TYPE HELPERS (formerly city_type)
// ============================================
export async function findServiceTypeById(serviceTypeId: number) {
  const result = await db.select().from(serviceTypes).where(eq(serviceTypes.id, serviceTypeId)).limit(1);
  return result[0] || null;
}

// ============================================
// TRIP HELPERS
// ============================================
export async function createTrip(tripData: any) {
  const uniqueId = await generateUniqueIdForTable(trips);
  const result = await db.insert(trips).values({
    uniqueId,
    ...tripData
  }).returning();
  return result[0];
}

export async function findTripById(tripId: number) {
  const result = await db.select().from(trips).where(eq(trips.id, tripId)).limit(1);
  return result[0] || null;
}

export async function updateTrip(tripId: number, updateData: any) {
  const result = await db.update(trips)
    .set(updateData)
    .where(eq(trips.id, tripId))
    .returning();
  return result[0] || null;
}

// ============================================
// TRIP SERVICE HELPERS
// ============================================
export async function findTripServiceByServiceTypeId(serviceTypeId: number) {
  const result = await db.select().from(tripServices)
    .where(eq(tripServices.serviceTypeId, serviceTypeId))
    .orderBy(desc(tripServices.id))
    .limit(1);
  return result[0] || null;
}

// ============================================
// TRIP LOCATION HELPERS
// ============================================
export async function createTripLocation(locationData: any) {
  const result = await db.insert(tripLocations).values(locationData).returning();
  return result[0];
}

// ============================================
// WALLET HELPERS
// ============================================
export async function createWalletHistory(walletData: any) {
  const uniqueId = await generateUniqueIdForTable(walletHistory);
  const result = await db.insert(walletHistory).values({
    uniqueId,
    ...walletData
  }).returning();
  return result[0];
}

export async function getUserWalletHistory(userId: number, limit: number = 50) {
  return await db
    .select()
    .from(walletHistory)
    .where(eq(walletHistory.userId, userId))
    .orderBy(desc(walletHistory.createdAt))
    .limit(limit);
}

export async function updateUserWallet(userId: number, amount: number) {
  // Update user's wallet balance
  const result = await db
    .update(users)
    .set({ 
      walletBalance: sql`${users.walletBalance} + ${amount}`,
      updatedAt: new Date()
    })
    .where(eq(users.id, userId))
    .returning();
  return result[0];
}

// ============================================
// PROMO CODE HELPERS
// ============================================
export async function findPromoCodeByCode(promoCode: string) {
  const result = await db
    .select()
    .from(promoCodes)
    .where(eq(promoCodes.promocode, promoCode.toUpperCase()))
    .limit(1);
  return result[0] || null;
}

export async function checkUserPromoUsed(userId: number, promoId: number) {
  const result = await db
    .select()
    .from(userPromoUsed)
    .where(
      and(
        eq(userPromoUsed.userId, userId),
        eq(userPromoUsed.promoId, promoId)
      )
    )
    .limit(1);
  return result[0] || null;
}

export async function createUserPromoUsed(userId: number, promoId: number, tripId?: number) {
  const result = await db.insert(userPromoUsed).values({
    userId,
    promoId,
    tripId: tripId || null
  }).returning();
  return result[0];
}

// ============================================
// TRIP HISTORY HELPERS
// ============================================
export async function getUserTripHistory(userId: number, limit: number = 50, offset: number = 0) {
  return await db
    .select({
      trip: trips,
      provider: {
        id: providers.id,
        firstName: providers.firstName,
        lastName: providers.lastName,
        phone: providers.phone,
        rating: providers.rating,
        profilePicture: providers.profilePicture
      },
      serviceType: {
        id: serviceTypes.id,
        typeName: serviceTypes.typeName,
        icon: serviceTypes.icon
      }
    })
    .from(trips)
    .leftJoin(providers, eq(trips.providerId, providers.id))
    .leftJoin(serviceTypes, eq(trips.serviceTypeId, serviceTypes.id))
    .where(eq(trips.userId, userId))
    .orderBy(desc(trips.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getCompletedTripsCount(userId: number) {
  const result = await db
    .select({ count: sql<number>`count(*)` })
    .from(trips)
    .where(
      and(
        eq(trips.userId, userId),
        eq(trips.isTripCompleted, 1)
      )
    );
  return result[0]?.count || 0;
}

// ============================================
// ADMIN DASHBOARD HELPERS
// ============================================
export async function getTotalUsers() {
  const result = await db
    .select({ count: sql<number>`count(*)` })
    .from(users);
  return result[0]?.count || 0;
}

export async function getTotalProviders() {
  const result = await db
    .select({ count: sql<number>`count(*)` })
    .from(providers);
  return result[0]?.count || 0;
}

export async function getTotalTrips() {
  const result = await db
    .select({ count: sql<number>`count(*)` })
    .from(trips);
  return result[0]?.count || 0;
}

export async function getTotalCompletedTrips() {
  const result = await db
    .select({ count: sql<number>`count(*)` })
    .from(trips)
    .where(eq(trips.isTripCompleted, 1));
  return result[0]?.count || 0;
}

export async function getTotalRevenue() {
  const result = await db
    .select({ total: sql<string>`sum(${trips.totalFare})` })
    .from(trips)
    .where(eq(trips.isTripCompleted, 1));
  return parseFloat(result[0]?.total || '0');
}

export async function getRecentUsers(limit: number = 10) {
  return await db
    .select()
    .from(users)
    .orderBy(desc(users.createdAt))
    .limit(limit);
}

export async function getRecentProviders(limit: number = 10) {
  return await db
    .select()
    .from(providers)
    .orderBy(desc(providers.createdAt))
    .limit(limit);
}

export async function getAllUsers(limit: number = 100, offset: number = 0) {
  return await db
    .select()
    .from(users)
    .orderBy(desc(users.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getAllProviders(limit: number = 100, offset: number = 0) {
  return await db
    .select()
    .from(providers)
    .orderBy(desc(providers.createdAt))
    .limit(limit)
    .offset(offset);
}
