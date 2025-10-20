/**
 * Database Queries with Drizzle ORM
 * 
 * This file contains reusable query functions for PostgreSQL
 * Replace Mongoose queries with these Drizzle equivalents
 */

import { db } from './index';
import { users, providers, trips, countries, cities } from './schema';
import { eq, and, or, like, gte, lte, desc, asc, sql } from 'drizzle-orm';

// ============================================
// USER QUERIES
// ============================================

export async function findUserByEmail(email: string) {
  return await db.query.users.findFirst({
    where: eq(users.email, email.toLowerCase().trim())
  });
}

export async function findUserByPhone(phone: string, countryPhoneCode: string) {
  return await db.query.users.findFirst({
    where: and(
      eq(users.phone, phone),
      eq(users.countryPhoneCode, countryPhoneCode)
    )
  });
}

export async function findUserById(id: number) {
  return await db.query.users.findFirst({
    where: eq(users.id, id)
  });
}

export async function createUser(userData: typeof users.$inferInsert) {
  const [user] = await db.insert(users).values(userData).returning();
  return user;
}

export async function updateUser(id: number, updates: Partial<typeof users.$inferInsert>) {
  const [user] = await db.update(users)
    .set({
      ...updates,
      updatedAt: new Date()
    })
    .where(eq(users.id, id))
    .returning();
  return user;
}

// ============================================
// PROVIDER QUERIES
// ============================================

export async function findProviderByEmail(email: string) {
  return await db.query.providers.findFirst({
    where: eq(providers.email, email.toLowerCase().trim())
  });
}

export async function findProviderById(id: number) {
  return await db.query.providers.findFirst({
    where: eq(providers.id, id)
  });
}

export async function findNearbyProviders(lat: number, lng: number, radiusKm: number = 5) {
  // Using Haversine formula to find nearby providers
  // Note: For production, use PostGIS extension for better performance
  const result = await db.select()
    .from(providers)
    .where(and(
      eq(providers.isAvailable, 1),
      eq(providers.isApproved, 1),
      sql`(
        6371 * acos(
          cos(radians(${lat})) * 
          cos(radians(${providers.providerLocationLat})) *
          cos(radians(${providers.providerLocationLng}) - radians(${lng})) +
          sin(radians(${lat})) *
          sin(radians(${providers.providerLocationLat}))
        )
      ) <= ${radiusKm}`
    ))
    .orderBy(sql`(
      6371 * acos(
        cos(radians(${lat})) * 
        cos(radians(${providers.providerLocationLat})) *
        cos(radians(${providers.providerLocationLng}) - radians(${lng})) +
        sin(radians(${lat})) *
        sin(radians(${providers.providerLocationLat}))
      )
    )`);
  
  return result;
}

export async function createProvider(providerData: typeof providers.$inferInsert) {
  const [provider] = await db.insert(providers).values(providerData).returning();
  return provider;
}

export async function updateProvider(id: number, updates: Partial<typeof providers.$inferInsert>) {
  const [provider] = await db.update(providers)
    .set({
      ...updates,
      updatedAt: new Date()
    })
    .where(eq(providers.id, id))
    .returning();
  return provider;
}

// ============================================
// TRIP QUERIES
// ============================================

export async function findTripById(id: number) {
  return await db.query.trips.findFirst({
    where: eq(trips.id, id),
    with: {
      user: true,
      provider: true
    }
  });
}

export async function findUserTrips(userId: number, limit: number = 10) {
  return await db.query.trips.findMany({
    where: eq(trips.userId, userId),
    orderBy: [desc(trips.createdAt)],
    limit: limit,
    with: {
      provider: {
        columns: {
          id: true,
          firstName: true,
          lastName: true,
          picture: true,
          rate: true
        }
      }
    }
  });
}

export async function findProviderTrips(providerId: number, limit: number = 10) {
  return await db.query.trips.findMany({
    where: eq(trips.providerId, providerId),
    orderBy: [desc(trips.createdAt)],
    limit: limit,
    with: {
      user: {
        columns: {
          id: true,
          firstName: true,
          lastName: true,
          picture: true,
          rate: true
        }
      }
    }
  });
}

export async function createTrip(tripData: typeof trips.$inferInsert) {
  const [trip] = await db.insert(trips).values(tripData).returning();
  return trip;
}

export async function updateTrip(id: number, updates: Partial<typeof trips.$inferInsert>) {
  const [trip] = await db.update(trips)
    .set({
      ...updates,
      updatedAt: new Date()
    })
    .where(eq(trips.id, id))
    .returning();
  return trip;
}

// ============================================
// COUNTRY & CITY QUERIES
// ============================================

export async function findAllCountries() {
  return await db.query.countries.findMany({
    where: eq(countries.isBusiness, 1),
    orderBy: [asc(countries.countryname)]
  });
}

export async function findCitiesByCountry(countryId: number) {
  return await db.query.cities.findMany({
    where: and(
      eq(cities.countryId, countryId),
      eq(cities.isBusiness, 1)
    ),
    orderBy: [asc(cities.cityname)]
  });
}

// ============================================
// EXAMPLE: Migration from Mongoose to Drizzle
// ============================================

/*
BEFORE (Mongoose):
```javascript
const user = await User.findOne({ email: email });
```

AFTER (Drizzle):
```javascript
const user = await findUserByEmail(email);
```

BEFORE (Mongoose):
```javascript
const user = new User(userData);
await user.save();
```

AFTER (Drizzle):
```javascript
const user = await createUser(userData);
```

BEFORE (Mongoose):
```javascript
await User.updateOne({ _id: userId }, { $set: { wallet: newBalance } });
```

AFTER (Drizzle):
```javascript
await updateUser(userId, { wallet: newBalance });
```

BEFORE (Mongoose):
```javascript
const trips = await Trip.find({ user_id: userId })
  .populate('provider_id')
  .sort({ created_at: -1 })
  .limit(10);
```

AFTER (Drizzle):
```javascript
const trips = await findUserTrips(userId, 10);
```
*/
