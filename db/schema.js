/**
 * Database Schema Exports for CommonJS
 * This file exports table definitions for use in legacy controllers
 */

const { pgTable, serial, varchar, integer, boolean, text, timestamp, numeric, json, index } = require('drizzle-orm/pg-core');

// Export the main tables needed by controllers

// Users table
const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uniqueId: integer('unique_id').unique().notNull(),
  firstName: varchar('first_name', { length: 255 }).default(''),
  lastName: varchar('last_name', { length: 255 }).default(''),
  email: varchar('email', { length: 255 }).default(''),
  phone: varchar('phone', { length: 20 }).default(''),
  wallet: numeric('wallet', { precision: 10, scale: 2 }).default('0'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

// Providers table
const providers = pgTable('providers', {
  id: serial('id').primaryKey(),
  uniqueId: integer('unique_id').unique().notNull(),
  firstName: varchar('first_name', { length: 255 }).default(''),
  lastName: varchar('last_name', { length: 255 }).default(''),
  email: varchar('email', { length: 255 }).default(''),
  phone: varchar('phone', { length: 20 }).default(''),
  serviceType: integer('service_type'),
  wallet: numeric('wallet', { precision: 10, scale: 2 }).default('0'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

// Trips table
const trips = pgTable('trips', {
  id: serial('id').primaryKey(),
  uniqueId: integer('unique_id').unique().notNull(),
  userId: integer('user_id'),
  providerId: integer('provider_id'),
  serviceTypeId: integer('service_type_id'),
  promoId: integer('promo_id'),
  totalFare: numeric('total_fare', { precision: 10, scale: 2 }).default('0'),
  totalDistance: numeric('total_distance', { precision: 10, scale: 2 }).default('0'),
  totalTime: numeric('total_time', { precision: 10, scale: 2 }).default('0'),
  adminProfit: numeric('admin_profit', { precision: 10, scale: 2 }).default('0'),
  providerProfit: numeric('provider_profit', { precision: 10, scale: 2 }).default('0'),
  isTripCompleted: integer('is_trip_completed').default(0),
  isTripCancelled: integer('is_trip_cancelled').default(0),
  paymentMode: varchar('payment_mode', { length: 50 }).default(''),
  cityId: integer('city_id'),
  adminCommission: numeric('admin_commission', { precision: 10, scale: 2 }).default('0'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

// Cities table
const cities = pgTable('cities', {
  id: serial('id').primaryKey(),
  countryId: integer('country_id'),
  cityname: varchar('cityname', { length: 255 }).default(''),
  timezone: varchar('timezone', { length: 100 }).default(''),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

// Service Types table
const serviceTypes = pgTable('service_types', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).default(''),
  cityId: integer('city_id'),
  countryId: integer('country_id'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

// Payment Transactions table
const paymentTransactions = pgTable('payment_transactions', {
  id: serial('id').primaryKey(),
  tripId: integer('trip_id'),
  userId: integer('user_id'),
  providerId: integer('provider_id'),
  amount: numeric('amount', { precision: 10, scale: 2 }).default('0'),
  paymentMode: varchar('payment_mode', { length: 50 }).default(''),
  transactionId: varchar('transaction_id', { length: 255 }).default(''),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

// Promo Codes table
const promoCodes = pgTable('promo_codes', {
  id: serial('id').primaryKey(),
  promocode: varchar('promocode', { length: 100 }).default(''),
  codeValue: numeric('code_value', { precision: 10, scale: 2 }).default('0'),
  codeType: integer('code_type').default(0),
  countryId: integer('country_id'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

// User Promo Used table
const userPromoUsed = pgTable('user_promo_used', {
  id: serial('id').primaryKey(),
  promoId: integer('promo_id'),
  userId: integer('user_id'),
  tripId: integer('trip_id'),
  userUsedAmount: numeric('user_used_amount', { precision: 10, scale: 2 }).default('0'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

// Admin Notifications table
const adminNotifications = pgTable('admin_notifications', {
  id: serial('id').primaryKey(),
  type: varchar('type', { length: 50 }).notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  message: text('message').notNull(),
  userId: integer('user_id'),
  providerId: integer('provider_id'),
  tripId: integer('trip_id'),
  isRead: boolean('is_read').default(false),
  createdAt: timestamp('created_at').defaultNow(),
  readAt: timestamp('read_at')
});

// Admin Settings table
const adminSettings = pgTable('admin_settings', {
  id: serial('id').primaryKey(),
  key: varchar('key', { length: 100 }).unique().notNull(),
  value: text('value'),
  dataType: varchar('data_type', { length: 20 }).default('string'),
  category: varchar('category', { length: 50 }).default('general'),
  description: text('description'),
  isEditable: boolean('is_editable').default(true),
  updatedAt: timestamp('updated_at').defaultNow()
});

// Support Tickets table
const supportTickets = pgTable('support_tickets', {
  id: serial('id').primaryKey(),
  ticketNumber: varchar('ticket_number', { length: 100 }).unique().notNull(),
  subject: varchar('subject', { length: 255 }).notNull(),
  description: text('description').notNull(),
  category: varchar('category', { length: 50 }).default('other'),
  priority: varchar('priority', { length: 20 }).default('medium'),
  status: varchar('status', { length: 30 }).default('open'),
  userId: integer('user_id'),
  providerId: integer('provider_id'),
  assignedTo: integer('assigned_to'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

// Support Messages table (if exists in schema.ts)
const supportMessages = pgTable('support_messages', {
  id: serial('id').primaryKey(),
  ticketId: integer('ticket_id'),
  senderType: varchar('sender_type', { length: 20 }),
  senderId: integer('sender_id'),
  message: text('message'),
  createdAt: timestamp('created_at').defaultNow()
});

// Countries table
const countries = pgTable('countries', {
  id: serial('id').primaryKey(),
  countryname: varchar('countryname', { length: 255 }).default(''),
  countrycode: varchar('countrycode', { length: 10 }).default(''),
  currency: varchar('currency', { length: 100 }).default(''),
  currencycode: varchar('currencycode', { length: 10 }).default(''),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

const admins = pgTable('admins', {
  id: serial('id').primaryKey(),
  username: varchar('username', { length: 255 }),
  email: varchar('email', { length: 255 }),
  createdAt: timestamp('created_at').defaultNow()
});

// Blog Categories table
const blogCategories = pgTable('blog_categories', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  slug: varchar('slug', { length: 100 }).unique().notNull(),
  description: text('description').default(''),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

// Blog Posts table
const blogPosts = pgTable('blog_posts', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).unique().notNull(),
  content: text('content').notNull(),
  excerpt: text('excerpt').default(''),
  featuredImage: text('featured_image').default(''),
  categoryId: integer('category_id'),
  authorId: integer('author_id'),
  status: varchar('status', { length: 20 }).default('draft'),
  views: integer('views').default(0),
  metaTitle: varchar('meta_title', { length: 255 }).default(''),
  metaDescription: text('meta_description').default(''),
  metaKeywords: text('meta_keywords').default(''),
  publishedAt: timestamp('published_at'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

// Blog Tags table
const blogTags = pgTable('blog_tags', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 50 }).notNull(),
  slug: varchar('slug', { length: 50 }).unique().notNull(),
  createdAt: timestamp('created_at').defaultNow()
});

// Blog Post Tags table
const blogPostTags = pgTable('blog_post_tags', {
  id: serial('id').primaryKey(),
  postId: integer('post_id').notNull(),
  tagId: integer('tag_id').notNull(),
  createdAt: timestamp('created_at').defaultNow()
});

module.exports = {
  users,
  providers,
  trips,
  cities,
  serviceTypes,
  paymentTransactions,
  promoCodes,
  userPromoUsed,
  adminNotifications,
  adminSettings,
  supportTickets,
  supportMessages,
  countries,
  admins,
  blogCategories,
  blogPosts,
  blogTags,
  blogPostTags
};
