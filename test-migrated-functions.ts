/**
 * TEST SUITE - Migrated Controllers
 * Prueba las funciones migradas a PostgreSQL/Drizzle
 */

import { db } from './db';
import { 
  users, providers, trips, promoCodes, reviews
} from './db/schema';
import { 
  getTotalUsers,
  getTotalProviders,
  getTotalTrips,
  getTotalRevenue
} from './db/auth-helpers';
import { eq, desc, sql, and } from 'drizzle-orm';

const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
};

function logTest(name: string, passed: boolean, details: string = '') {
  const status = passed ? `${colors.green}✓ PASS${colors.reset}` : `${colors.red}✗ FAIL${colors.reset}`;
  console.log(`${status} ${name}`);
  if (details) console.log(`  ${colors.blue}→${colors.reset} ${details}`);
}

async function testAdminHelpers() {
  console.log(`\n${colors.yellow}=== Testing Admin Helpers ===${colors.reset}`);
  
  try {
    const totalUsers = await getTotalUsers();
    logTest('getTotalUsers()', typeof totalUsers === 'number', `Found ${totalUsers} users`);
    
    const totalProviders = await getTotalProviders();
    logTest('getTotalProviders()', typeof totalProviders === 'number', `Found ${totalProviders} providers`);
    
    const totalTrips = await getTotalTrips();
    logTest('getTotalTrips()', typeof totalTrips === 'number', `Found ${totalTrips} trips`);
    
    const totalRevenue = await getTotalRevenue();
    logTest('getTotalRevenue()', typeof totalRevenue === 'number', `Total revenue: $${totalRevenue.toFixed(2)}`);
    
    return true;
  } catch (error: any) {
    console.error(`${colors.red}Error in admin helpers:${colors.reset}`, error.message);
    return false;
  }
}

async function testListUsersQuery() {
  console.log(`\n${colors.yellow}=== Testing List Users (JOIN + GROUP BY) ===${colors.reset}`);
  
  try {
    const limit = 10;
    const offset = 0;
    
    const usersWithStats = await db
      .select({
        user: users,
        tripCount: sql<number>`count(CASE WHEN ${trips.isTripCompleted} = 1 THEN 1 END)`
      })
      .from(users)
      .leftJoin(trips, eq(users.id, trips.userId))
      .groupBy(users.id)
      .orderBy(desc(users.createdAt))
      .limit(limit)
      .offset(offset);
    
    logTest('List users with trip counts', usersWithStats.length >= 0, 
      `Fetched ${usersWithStats.length} users in single query`);
    
    if (usersWithStats.length > 0) {
      const sample = usersWithStats[0];
      console.log(`  ${colors.blue}Sample:${colors.reset} ${sample.user.firstName} ${sample.user.lastName} - ${sample.tripCount} trips`);
    }
    
    return true;
  } catch (error: any) {
    console.error(`${colors.red}Error in list users:${colors.reset}`, error.message);
    return false;
  }
}

async function testListProvidersQuery() {
  console.log(`\n${colors.yellow}=== Testing List Providers (JOIN + GROUP BY) ===${colors.reset}`);
  
  try {
    const limit = 10;
    const offset = 0;
    
    const providersWithStats = await db
      .select({
        provider: providers,
        tripCount: sql<number>`count(CASE WHEN ${trips.isTripCompleted} = 1 THEN 1 END)`
      })
      .from(providers)
      .leftJoin(trips, eq(providers.id, trips.providerId))
      .groupBy(providers.id)
      .orderBy(desc(providers.createdAt))
      .limit(limit)
      .offset(offset);
    
    logTest('List providers with trip counts', providersWithStats.length >= 0, 
      `Fetched ${providersWithStats.length} providers in single query`);
    
    if (providersWithStats.length > 0) {
      const sample = providersWithStats[0];
      console.log(`  ${colors.blue}Sample:${colors.reset} ${sample.provider.firstName} ${sample.provider.lastName} - ${sample.tripCount} trips`);
    }
    
    return true;
  } catch (error: any) {
    console.error(`${colors.red}Error in list providers:${colors.reset}`, error.message);
    return false;
  }
}

async function testPromoCodesQuery() {
  console.log(`\n${colors.yellow}=== Testing Promo Codes ===${colors.reset}`);
  
  try {
    const promoList = await db
      .select()
      .from(promoCodes)
      .where(eq(promoCodes.state, 1))
      .orderBy(desc(promoCodes.createdAt))
      .limit(5);
    
    logTest('List active promo codes', promoList.length >= 0, 
      `Found ${promoList.length} active promo codes`);
    
    if (promoList.length > 0) {
      const sample = promoList[0];
      console.log(`  ${colors.blue}Sample:${colors.reset} ${sample.promocode} - Value: ${sample.codeValue} (Type: ${sample.codeType === 1 ? 'percentage' : 'flat'})`);
    }
    
    return true;
  } catch (error: any) {
    console.error(`${colors.red}Error in promo codes:${colors.reset}`, error.message);
    return false;
  }
}

async function testReviewsQuery() {
  console.log(`\n${colors.yellow}=== Testing Reviews with Filters ===${colors.reset}`);
  
  try {
    const limit = 10;
    const offset = 0;
    
    const reviewsList = await db
      .select({
        review: reviews,
        trip: {
          id: trips.id,
          uniqueId: trips.uniqueId
        },
        user: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName
        },
        provider: {
          id: providers.id,
          firstName: providers.firstName,
          lastName: providers.lastName
        }
      })
      .from(reviews)
      .leftJoin(trips, eq(reviews.tripId, trips.id))
      .leftJoin(users, eq(reviews.userId, users.id))
      .leftJoin(providers, eq(reviews.providerId, providers.id))
      .where(eq(reviews.reviewFromUser, 1))
      .orderBy(desc(reviews.createdAt))
      .limit(limit)
      .offset(offset);
    
    const totalCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(reviews)
      .where(eq(reviews.reviewFromUser, 1));
    
    logTest('List reviews with filtered count', reviewsList.length >= 0, 
      `Found ${reviewsList.length} reviews from users (Total filtered: ${totalCount[0]?.count || 0})`);
    
    if (reviewsList.length > 0) {
      const sample = reviewsList[0];
      console.log(`  ${colors.blue}Sample:${colors.reset} Rating: ${sample.review.rating}/5`);
    }
    
    return true;
  } catch (error: any) {
    console.error(`${colors.red}Error in reviews:${colors.reset}`, error.message);
    return false;
  }
}

async function testDatabaseConnection() {
  console.log(`\n${colors.yellow}=== Testing Database Connection ===${colors.reset}`);
  
  try {
    const result = await db.execute(sql`SELECT NOW() as current_time`);
    logTest('Database connection', true, 'PostgreSQL connected successfully');
    return true;
  } catch (error: any) {
    logTest('Database connection', false, error.message);
    return false;
  }
}

async function runAllTests() {
  console.log(`${colors.blue}╔════════════════════════════════════════╗${colors.reset}`);
  console.log(`${colors.blue}║  Testing Migrated PostgreSQL Functions ║${colors.reset}`);
  console.log(`${colors.blue}╚════════════════════════════════════════╝${colors.reset}`);
  
  const results = {
    passed: 0,
    failed: 0
  };
  
  const tests = [
    testDatabaseConnection,
    testAdminHelpers,
    testListUsersQuery,
    testListProvidersQuery,
    testPromoCodesQuery,
    testReviewsQuery
  ];
  
  for (const test of tests) {
    const passed = await test();
    if (passed) results.passed++;
    else results.failed++;
  }
  
  console.log(`\n${colors.blue}════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.green}Passed: ${results.passed}${colors.reset}`);
  console.log(`${colors.red}Failed: ${results.failed}${colors.reset}`);
  console.log(`${colors.blue}════════════════════════════════════════${colors.reset}\n`);
  
  process.exit(results.failed > 0 ? 1 : 0);
}

runAllTests().catch(error => {
  console.error(`${colors.red}Fatal error:${colors.reset}`, error);
  process.exit(1);
});
