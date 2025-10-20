/**
 * JoltCab Database Schema - PostgreSQL with Drizzle ORM
 * 
 * MIGRATION STATUS: Phase 1 Complete
 * 
 * ✅ COMPLETED:
 * - 11 core tables with proper foreign keys
 * - users, providers, trips (main entities)
 * - countries, cities (location)
 * - admins, roles (admin system)
 * - promo_codes, reviews, wallet_history, payment_transactions
 * 
 * 🔄 TODO - Tables needed for complete FK coverage:
 * - service_types (for providers.serviceType, trips.serviceTypeId)
 * - zones (for providers.zoneQueueId)
 * - documents, trip_locations, etc. (40+ remaining models)
 * 
 * NOTE: Some integer fields currently lack .references() because their
 * parent tables haven't been migrated yet. These will be added in Phase 2.
 */

import { pgTable, serial, varchar, integer, boolean, text, timestamp, numeric, json, index, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// ============================================
// ENUMS
// ============================================
export const loginByEnum = pgEnum('login_by', ['manual', 'google', 'facebook']);
export const deviceTypeEnum = pgEnum('device_type', ['ios', 'android', 'web']);
export const genderEnum = pgEnum('gender', ['male', 'female', 'other']);

// ============================================
// USER TABLE
// ============================================
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uniqueId: integer('unique_id').unique().notNull(),
  userType: integer('user_type').default(0),
  userTypeId: integer('user_type_id'),
  firstName: varchar('first_name', { length: 255 }).default(''),
  lastName: varchar('last_name', { length: 255 }).default(''),
  email: varchar('email', { length: 255 }).default(''),
  countryPhoneCode: varchar('country_phone_code', { length: 10 }).default(''),
  phone: varchar('phone', { length: 20 }).default(''),
  gender: varchar('gender', { length: 20 }).default(''),
  token: text('token').default(''),
  password: varchar('password', { length: 255 }).default(''),
  picture: text('picture').default(''),
  deviceToken: text('device_token').default(''),
  deviceType: varchar('device_type', { length: 20 }).default(''),
  corporateIds: json('corporate_ids').$type<string[]>().default([]),
  bio: text('bio').default(''),
  favouriteProviders: json('favourite_providers').$type<string[]>().default([]),
  address: text('address').default(''),
  zipcode: varchar('zipcode', { length: 20 }).default(''),
  socialUniqueId: varchar('social_unique_id', { length: 255 }).default(''),
  socialIds: json('social_ids').$type<string[]>().default([]),
  loginBy: varchar('login_by', { length: 20 }).default('manual'),
  deviceTimezone: varchar('device_timezone', { length: 100 }).default(''),
  city: varchar('city', { length: 255 }).default(''),
  isDocumentUploaded: integer('is_document_uploaded').default(1),
  referredBy: integer('referred_by').references(() => users.id),
  isReferral: integer('is_referral').default(0),
  country: varchar('country', { length: 255 }).default(''),
  totalReferrals: integer('total_referrals').default(0),
  refferalCredit: numeric('refferal_credit', { precision: 10, scale: 2 }).default('0'),
  wallet: numeric('wallet', { precision: 10, scale: 2 }).default('0'),
  walletCurrencyCode: varchar('wallet_currency_code', { length: 10 }).default(''),
  isUseWallet: integer('is_use_wallet').default(0),
  currentTripId: integer('current_trip_id').references(() => trips.id),
  isApproved: integer('is_approved').default(1),
  promoCount: integer('promo_count').default(0),
  homeAddress: text('home_address').default(''),
  workAddress: text('work_address').default(''),
  homeLocationLat: numeric('home_location_lat', { precision: 10, scale: 7 }),
  homeLocationLng: numeric('home_location_lng', { precision: 10, scale: 7 }),
  workLocationLat: numeric('work_location_lat', { precision: 10, scale: 7 }),
  workLocationLng: numeric('work_location_lng', { precision: 10, scale: 7 }),
  totalRequest: integer('total_request').default(0),
  completedRequest: integer('completed_request').default(0),
  cancelledRequest: integer('cancelled_request').default(0),
  appVersion: varchar('app_version', { length: 50 }).default(''),
  referralCode: varchar('referral_code', { length: 50 }).default(''),
  rate: numeric('rate', { precision: 3, scale: 2 }).default('0'),
  rateCount: integer('rate_count').default(0),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  countryIdx: index('users_country_idx').on(table.country, table.isApproved),
  phoneIdx: index('users_phone_idx').on(table.phone, table.isApproved),
  emailIdx: index('users_email_idx').on(table.email, table.isApproved),
  socialIdx: index('users_social_idx').on(table.socialUniqueId),
  referralIdx: index('users_referral_idx').on(table.referralCode),
  deviceIdx: index('users_device_idx').on(table.deviceType, table.uniqueId, table.deviceToken),
}));

// ============================================
// PROVIDER (DRIVER) TABLE
// ============================================
export const providers = pgTable('providers', {
  id: serial('id').primaryKey(),
  uniqueId: integer('unique_id').unique().notNull(),
  providerType: integer('provider_type').default(0),
  providerTypeId: integer('provider_type_id'),
  firstName: varchar('first_name', { length: 255 }).default(''),
  lastName: varchar('last_name', { length: 255 }).default(''),
  email: varchar('email', { length: 255 }).default(''),
  gender: varchar('gender', { length: 20 }).default(''),
  countryPhoneCode: varchar('country_phone_code', { length: 10 }).default(''),
  phone: varchar('phone', { length: 20 }).default(''),
  password: varchar('password', { length: 255 }).default(''),
  picture: text('picture').default(''),
  token: text('token').default(''),
  serviceType: integer('service_type').references(() => serviceTypes.id),
  admintypeid: integer('admintypeid'),
  carModel: varchar('car_model', { length: 255 }).default(''),
  carNumber: varchar('car_number', { length: 255 }).default(''),
  deviceToken: text('device_token').default(''),
  deviceType: varchar('device_type', { length: 20 }).default(''),
  appVersion: varchar('app_version', { length: 50 }).default(''),
  bio: text('bio').default(''),
  address: text('address').default(''),
  zipcode: varchar('zipcode', { length: 20 }).default(''),
  socialUniqueId: varchar('social_unique_id', { length: 255 }).default(''),
  loginBy: varchar('login_by', { length: 20 }).default('manual'),
  deviceTimezone: varchar('device_timezone', { length: 100 }).default(''),
  bearing: numeric('bearing', { precision: 10, scale: 2 }).default('0'),
  city: varchar('city', { length: 255 }).default(''),
  cityid: integer('cityid').references(() => cities.id),
  country: varchar('country', { length: 255 }).default(''),
  countryId: integer('country_id').references(() => countries.id),
  isUseGoogleDistance: boolean('is_use_google_distance').default(false),
  vehicleDetail: json('vehicle_detail').$type<any[]>().default([]),
  languages: json('languages').$type<string[]>().default([]),
  receivedTripFromGender: json('received_trip_from_gender').$type<string[]>().default([]),
  isTrip: json('is_trip').$type<string[]>().default([]),
  providerLocationLat: numeric('provider_location_lat', { precision: 10, scale: 7 }),
  providerLocationLng: numeric('provider_location_lng', { precision: 10, scale: 7 }),
  providerPreviousLocationLat: numeric('provider_previous_location_lat', { precision: 10, scale: 7 }),
  providerPreviousLocationLng: numeric('provider_previous_location_lng', { precision: 10, scale: 7 }),
  isAvailable: integer('is_available').default(0),
  totalRequest: integer('total_request').default(0),
  acceptedRequest: integer('accepted_request').default(0),
  completedRequest: integer('completed_request').default(0),
  cancelledRequest: integer('cancelled_request').default(0),
  rejectedRequest: integer('rejected_request').default(0),
  isActive: integer('is_active').default(0),
  isApproved: integer('is_approved').default(0),
  isPartnerApprovedByAdmin: integer('is_partner_approved_by_admin').default(0),
  isDocumentUploaded: integer('is_document_uploaded').default(0),
  isDocumentsExpired: boolean('is_documents_expired').default(false),
  isVehicleDocumentUploaded: boolean('is_vehicle_document_uploaded').default(false),
  deviceUniqueCode: varchar('device_unique_code', { length: 255 }).default(''),
  accountId: varchar('account_id', { length: 255 }).default(''),
  bankId: varchar('bank_id', { length: 255 }).default(''),
  rate: numeric('rate', { precision: 3, scale: 2 }).default('0'),
  rateCount: integer('rate_count').default(0),
  wallet: numeric('wallet', { precision: 10, scale: 2 }).default('0'),
  walletCurrencyCode: varchar('wallet_currency_code', { length: 10 }).default(''),
  startOnlineTime: timestamp('start_online_time'),
  referredBy: integer('referred_by').references(() => providers.id),
  isReferral: integer('is_referral').default(1),
  referralCode: varchar('referral_code', { length: 50 }).default(''),
  totalReferrals: integer('total_referrals').default(0),
  inZoneQueue: boolean('in_zone_queue').default(false),
  zoneQueueNo: integer('zone_queue_no'),
  zoneQueueId: integer('zone_queue_id').references(() => zones.id),
  locationUpdatedTime: timestamp('location_updated_time').defaultNow(),
  lastTransferredDate: timestamp('last_transferred_date').defaultNow(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  countryServiceIdx: index('providers_country_service_idx').on(table.country, table.serviceType, table.providerType, table.isApproved, table.isPartnerApprovedByAdmin),
  deviceIdx: index('providers_device_idx').on(table.deviceType, table.uniqueId, table.deviceToken),
  countryIdx: index('providers_country_idx').on(table.country),
}));

// ============================================
// TRIP TABLE
// ============================================
export const trips = pgTable('trips', {
  id: serial('id').primaryKey(),
  uniqueId: integer('unique_id').unique().notNull(),
  invoiceNumber: varchar('invoice_number', { length: 255 }).default(''),
  providerLanguage: json('provider_language').$type<number[]>().default([]),
  receivedTripFromGender: json('received_trip_from_gender').$type<string[]>().default([]),
  accessibility: json('accessibility').$type<string[]>().default([]),
  serviceTypeId: integer('service_type_id').references(() => serviceTypes.id),
  confirmedProvider: integer('confirmed_provider').references(() => providers.id),
  currentProvider: integer('current_provider').references(() => providers.id),
  currentProviders: json('current_providers').$type<number[]>().default([]),
  providersIdThatRejectedTrip: json('providers_id_that_rejected_trip').$type<number[]>().default([]),
  userId: integer('user_id').references(() => users.id),
  providerId: integer('provider_id').references(() => providers.id),
  tripServiceCityTypeId: integer('trip_service_city_type_id'),
  isTripInsideZoneQueue: boolean('is_trip_inside_zone_queue').default(false),
  isFavouriteProvider: boolean('is_favourite_provider').default(false),
  speed: numeric('speed', { precision: 10, scale: 2 }).default('0'),
  bearing: numeric('bearing', { precision: 10, scale: 2 }).default('0'),
  tripType: integer('trip_type').default(0),
  carRentalId: integer('car_rental_id'),
  userType: integer('user_type').default(0),
  providerType: integer('provider_type').default(0),
  userTypeId: integer('user_type_id'),
  providerTypeId: integer('provider_type_id'),
  paymentId: integer('payment_id').default(0),
  roomNumber: varchar('room_number', { length: 50 }).default(''),
  floor: integer('floor').default(0),
  providerFirstName: varchar('provider_first_name', { length: 255 }).default(''),
  providerLastName: varchar('provider_last_name', { length: 255 }).default(''),
  userFirstName: varchar('user_first_name', { length: 255 }).default(''),
  userLastName: varchar('user_last_name', { length: 255 }).default(''),
  isProviderAccepted: integer('is_provider_accepted').default(0),
  isProviderStatus: integer('is_provider_status').default(0),
  isTripEnd: integer('is_trip_end').default(0),
  isTripCompleted: integer('is_trip_completed').default(0),
  isTripCancelled: integer('is_trip_cancelled').default(0),
  isTripCancelledByUser: integer('is_trip_cancelled_by_user').default(0),
  tripTypeAmount: numeric('trip_type_amount', { precision: 10, scale: 2 }).default('0'),
  isTripCancelledByProvider: integer('is_trip_cancelled_by_provider').default(0),
  isMinFareUsed: integer('is_min_fare_used').default(0),
  isUserRated: integer('is_user_rated').default(0),
  isProviderRated: integer('is_provider_rated').default(0),
  providerToUserEstimatedDistance: numeric('provider_to_user_estimated_distance', { precision: 10, scale: 2 }),
  providerToUserEstimatedTime: numeric('provider_to_user_estimated_time', { precision: 10, scale: 2 }),
  isUserInvoiceShow: integer('is_user_invoice_show').default(0),
  isProviderInvoiceShow: integer('is_provider_invoice_show').default(0),
  isSurgeHours: integer('is_surge_hours').default(0),
  surgeMultiplier: numeric('surge_multiplier', { precision: 5, scale: 2 }).default('0'),
  isCancellationFee: integer('is_cancellation_fee').default(0),
  isPaid: integer('is_paid').default(0),
  isPendingPayments: integer('is_pending_payments').default(0),
  walletPayment: numeric('wallet_payment', { precision: 10, scale: 2 }).default('0'),
  totalAfterWalletPayment: numeric('total_after_wallet_payment', { precision: 10, scale: 2 }).default('0'),
  remainingPayment: numeric('remaining_payment', { precision: 10, scale: 2 }).default('0'),
  isTip: boolean('is_tip').default(false),
  tipAmount: numeric('tip_amount', { precision: 10, scale: 2 }).default('0'),
  isToll: boolean('is_toll').default(false),
  tollAmount: numeric('toll_amount', { precision: 10, scale: 2 }).default('0'),
  sourceAddress: text('source_address').default(''),
  destinationAddress: text('destination_address').default(''),
  sourceLocationLat: numeric('source_location_lat', { precision: 10, scale: 7 }),
  sourceLocationLng: numeric('source_location_lng', { precision: 10, scale: 7 }),
  destinationLocationLat: numeric('destination_location_lat', { precision: 10, scale: 7 }),
  destinationLocationLng: numeric('destination_location_lng', { precision: 10, scale: 7 }),
  providerLocationLat: numeric('provider_location_lat', { precision: 10, scale: 7 }),
  providerLocationLng: numeric('provider_location_lng', { precision: 10, scale: 7 }),
  providerPreviousLocationLat: numeric('provider_previous_location_lat', { precision: 10, scale: 7 }),
  providerPreviousLocationLng: numeric('provider_previous_location_lng', { precision: 10, scale: 7 }),
  findNearestProviderTime: timestamp('find_nearest_provider_time'),
  serverStartTimeForSchedule: timestamp('server_start_time_for_schedule').defaultNow(),
  noOfTimeSendRequest: integer('no_of_time_send_request').default(0),
  isScheduleTrip: boolean('is_schedule_trip').default(false),
  completeDateTag: varchar('complete_date_tag', { length: 255 }).default(''),
  completeDateInCityTimezone: timestamp('complete_date_in_city_timezone'),
  promoId: integer('promo_id').references(() => promoCodes.id),
  currency: varchar('currency', { length: 10 }).default(''),
  currencycode: varchar('currencycode', { length: 10 }).default(''),
  adminCurrency: varchar('admin_currency', { length: 10 }).default(''),
  adminCurrencycode: varchar('admin_currencycode', { length: 10 }).default(''),
  unit: integer('unit').default(0),
  timezone: varchar('timezone', { length: 100 }).default(''),
  cancelReason: text('cancel_reason').default(''),
  paymentError: text('payment_error').default(''),
  paymentErrorMessage: text('payment_error_message').default(''),
  totalDistance: numeric('total_distance', { precision: 10, scale: 2 }).default('0'),
  totalTime: numeric('total_time', { precision: 10, scale: 2 }).default('0'),
  totalWaitingTime: numeric('total_waiting_time', { precision: 10, scale: 2 }).default('0'),
  baseDistanceCost: numeric('base_distance_cost', { precision: 10, scale: 2 }).default('0'),
  baseTimeCost: numeric('base_time_cost', { precision: 10, scale: 2 }).default('0'),
  baseFare: numeric('base_fare', { precision: 10, scale: 2 }).default('0'),
  minFare: numeric('min_fare', { precision: 10, scale: 2 }).default('0'),
  totalFare: numeric('total_fare', { precision: 10, scale: 2 }).default('0'),
  taxFare: numeric('tax_fare', { precision: 10, scale: 2 }).default('0'),
  serviceFare: numeric('service_fare', { precision: 10, scale: 2 }).default('0'),
  adminProfit: numeric('admin_profit', { precision: 10, scale: 2 }).default('0'),
  providerProfit: numeric('provider_profit', { precision: 10, scale: 2 }).default('0'),
  providerHaveProfit: numeric('provider_have_profit', { precision: 10, scale: 2 }).default('0'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  userIdx: index('trips_user_idx').on(table.userId),
  providerIdx: index('trips_provider_idx').on(table.providerId),
  statusIdx: index('trips_status_idx').on(table.isTripCompleted, table.isTripCancelled),
  createdIdx: index('trips_created_idx').on(table.createdAt),
}));

// ============================================
// RELATIONS
// ============================================
export const usersRelations = relations(users, ({ many }) => ({
  trips: many(trips, { relationName: 'user_trips' }),
}));

export const providersRelations = relations(providers, ({ one, many }) => ({
  trips: many(trips, { relationName: 'provider_trips' }),
  city: one(cities, {
    fields: [providers.cityid],
    references: [cities.id],
  }),
  country: one(countries, {
    fields: [providers.countryId],
    references: [countries.id],
  }),
  serviceType: one(serviceTypes, {
    fields: [providers.serviceType],
    references: [serviceTypes.id],
  }),
  zone: one(zones, {
    fields: [providers.zoneQueueId],
    references: [zones.id],
  }),
  providerVehicles: many(providerVehicles),
  userDocuments: many(userDocuments),
}));

export const tripsRelations = relations(trips, ({ one }) => ({
  user: one(users, {
    fields: [trips.userId],
    references: [users.id],
    relationName: 'user_trips',
  }),
  provider: one(providers, {
    fields: [trips.providerId],
    references: [providers.id],
    relationName: 'provider_trips',
  }),
  serviceType: one(serviceTypes, {
    fields: [trips.serviceTypeId],
    references: [serviceTypes.id],
  }),
  promoCode: one(promoCodes, {
    fields: [trips.promoId],
    references: [promoCodes.id],
  }),
}));

// ============================================
// COUNTRY TABLE
// ============================================
export const countries = pgTable('countries', {
  id: serial('id').primaryKey(),
  countryname: varchar('countryname', { length: 255 }).default(''),
  countrycode: varchar('countrycode', { length: 10 }).default(''),
  alpha2: varchar('alpha2', { length: 2 }).default(''),
  currency: varchar('currency', { length: 100 }).default(''),
  flagUrl: text('flag_url').default(''),
  currencycode: varchar('currencycode', { length: 10 }).default(''),
  currencysign: varchar('currencysign', { length: 10 }).default(''),
  countrytimezone: varchar('countrytimezone', { length: 100 }).default(''),
  countryAllTimezone: json('country_all_timezone').$type<string[]>().default([]),
  countryphonecode: varchar('countryphonecode', { length: 10 }).default(''),
  isBusiness: integer('is_business').default(1),
  referralBonusToUser: numeric('referral_bonus_to_user', { precision: 10, scale: 2 }).default('0'),
  bonusToProviderreferral: numeric('bonus_to_providerreferral', { precision: 10, scale: 2 }).default('0'),
  referralBonusToProvider: numeric('referral_bonus_to_provider', { precision: 10, scale: 2 }).default('0'),
  bonusToUserreferral: numeric('bonus_to_userreferral', { precision: 10, scale: 2 }).default('0'),
  phoneNumberMinLength: integer('phone_number_min_length').default(8),
  phoneNumberLength: integer('phone_number_length').default(10),
  isReferral: boolean('is_referral').default(true),
  userreferral: numeric('userreferral', { precision: 10, scale: 2 }).default('0'),
  isProviderReferral: boolean('is_provider_referral').default(true),
  providerreferral: numeric('providerreferral', { precision: 10, scale: 2 }).default('0'),
  defaultSelected: boolean('default_selected').default(false),
  isAutoTransfer: boolean('is_auto_transfer').default(true),
  autoTransferDay: integer('auto_transfer_day').default(7),
  dailyCronDate: timestamp('daily_cron_date'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  countryBusinessIdx: index('countries_business_idx').on(table.countryname, table.isBusiness),
}));

// ============================================
// CITY TABLE
// ============================================
export const cities = pgTable('cities', {
  id: serial('id').primaryKey(),
  countryId: integer('country_id').references(() => countries.id),
  countryname: varchar('countryname', { length: 255 }).default(''),
  fullCityname: varchar('full_cityname', { length: 255 }).default(''),
  timezone: varchar('timezone', { length: 100 }).default(''),
  cityname: varchar('cityname', { length: 255 }).default(''),
  isUseCityBoundary: boolean('is_use_city_boundary').default(false),
  cityLocations: json('city_locations').$type<any[]>().default([]),
  paymentGateway: json('payment_gateway').$type<number[]>().default([]),
  unit: integer('unit').default(1),
  isPaymentModeCash: integer('is_payment_mode_cash').default(1),
  isPaymentModeCard: integer('is_payment_mode_card').default(1),
  isPromoApplyForCash: integer('is_promo_apply_for_cash').default(1),
  isPromoApplyForCard: integer('is_promo_apply_for_card').default(1),
  isBusiness: integer('is_business').default(1),
  airportBusiness: integer('airport_business').default(1),
  cityBusiness: integer('city_business').default(1),
  zoneBusiness: integer('zone_business').default(1),
  isCountryBusiness: integer('is_country_business').default(1),
  destinationCity: json('destination_city').$type<number[]>().default([]),
  citycode: varchar('citycode', { length: 50 }).default(''),
  cityLatLongLat: numeric('city_lat_long_lat', { precision: 10, scale: 7 }),
  cityLatLongLng: numeric('city_lat_long_lng', { precision: 10, scale: 7 }),
  cityRadius: numeric('city_radius', { precision: 10, scale: 2 }).default('50'),
  isAskUserForFixedFare: boolean('is_ask_user_for_fixed_fare').default(false),
  providerMinWalletAmountSetForReceivedCashRequest: numeric('provider_min_wallet_amount_set_for_received_cash_request', { precision: 10, scale: 2 }).default('0'),
  isCheckProviderWalletAmountForReceivedCashRequest: boolean('is_check_provider_wallet_amount_for_received_cash_request').default(false),
  isProviderEarningSetInWalletOnCashPayment: boolean('is_provider_earning_set_in_wallet_on_cash_payment').default(false),
  isProviderEarningSetInWalletOnOtherPayment: boolean('is_provider_earning_set_in_wallet_on_other_payment').default(false),
  dailyCronDate: timestamp('daily_cron_date'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  countryBusinessIdx: index('cities_country_business_idx').on(table.countryId, table.isBusiness),
  countryNameIdx: index('cities_country_name_idx').on(table.countryname, table.isBusiness),
  citynameIdx: index('cities_cityname_idx').on(table.cityname),
}));

// ============================================
// PROMO CODE TABLE
// ============================================
export const promoCodes = pgTable('promo_codes', {
  id: serial('id').primaryKey(),
  promocode: varchar('promocode', { length: 100 }).default(''),
  codeValue: numeric('code_value', { precision: 10, scale: 2 }).default('0'),
  codeType: integer('code_type').default(0),
  codeUses: integer('code_uses').default(0),
  userUsedPromo: integer('user_used_promo').default(0),
  state: integer('state').default(0),
  countryId: integer('country_id').references(() => countries.id),
  cityId: json('city_id').$type<number[]>().default([]),
  startDate: timestamp('start_date').defaultNow(),
  codeExpiry: timestamp('code_expiry'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  promocodeCountryIdx: index('promo_codes_country_idx').on(table.promocode, table.countryId),
  stateIdx: index('promo_codes_state_idx').on(table.state, table.startDate, table.codeExpiry),
  promocodeExpiryIdx: index('promo_codes_expiry_idx').on(table.promocode, table.codeExpiry),
}));

// ============================================
// ADMIN TABLE
// ============================================
export const admins = pgTable('admins', {
  id: serial('id').primaryKey(),
  username: varchar('username', { length: 255 }).default(''),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: varchar('password', { length: 255 }).default(''),
  firstName: varchar('first_name', { length: 255 }).default(''),
  lastName: varchar('last_name', { length: 255 }).default(''),
  phone: varchar('phone', { length: 20 }).default(''),
  avatar: text('avatar').default(''),
  token: text('token').default(''),
  type: integer('type').default(0),
  urlArray: json('url_array').$type<string[]>().default([]),
  roleId: integer('role_id'),
  customPermissions: json('custom_permissions').$type<any[]>().default([]),
  isActive: boolean('is_active').default(true),
  isEmailVerified: boolean('is_email_verified').default(false),
  emailVerificationToken: varchar('email_verification_token', { length: 255 }),
  passwordResetToken: varchar('password_reset_token', { length: 255 }),
  passwordResetExpires: timestamp('password_reset_expires'),
  twoFactorEnabled: boolean('two_factor_enabled').default(false),
  twoFactorSecret: varchar('two_factor_secret', { length: 255 }),
  twoFactorBackupCodes: json('two_factor_backup_codes').$type<any[]>().default([]),
  lastLogin: timestamp('last_login'),
  lastLoginIp: varchar('last_login_ip', { length: 50 }),
  failedLoginAttempts: integer('failed_login_attempts').default(0),
  accountLockedUntil: timestamp('account_locked_until'),
  activeSessions: json('active_sessions').$type<any[]>().default([]),
  createdBy: integer('created_by'),
  updatedBy: integer('updated_by'),
  department: varchar('department', { length: 50 }).default('general'),
  notes: text('notes').default(''),
  preferences: json('preferences').$type<any>().default({}),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  emailIdx: index('admins_email_idx').on(table.email),
  usernameIdx: index('admins_username_idx').on(table.username),
}));

// ============================================
// ROLE TABLE
// ============================================
export const roles = pgTable('roles', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull().unique(),
  displayName: varchar('display_name', { length: 100 }).default(''),
  description: text('description').default(''),
  permissions: json('permissions').$type<any[]>().default([]),
  isSystem: boolean('is_system').default(false),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

// ============================================
// REVIEWS TABLE
// ============================================
export const reviews = pgTable('reviews', {
  id: serial('id').primaryKey(),
  tripId: integer('trip_id').references(() => trips.id),
  userId: integer('user_id').references(() => users.id),
  providerId: integer('provider_id').references(() => providers.id),
  userRating: numeric('user_rating', { precision: 3, scale: 2 }).default('0'),
  providerRating: numeric('provider_rating', { precision: 3, scale: 2 }).default('0'),
  userReview: text('user_review').default(''),
  providerReview: text('provider_review').default(''),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  tripIdx: index('reviews_trip_idx').on(table.tripId),
  userIdx: index('reviews_user_idx').on(table.userId),
  providerIdx: index('reviews_provider_idx').on(table.providerId),
}));

// ============================================
// WALLET HISTORY TABLE
// ============================================
export const walletHistory = pgTable('wallet_history', {
  id: serial('id').primaryKey(),
  uniqueId: integer('unique_id').unique().notNull(),
  userId: integer('user_id').references(() => users.id),
  providerId: integer('provider_id').references(() => providers.id),
  tripId: integer('trip_id').references(() => trips.id),
  userType: integer('user_type').default(0),
  amount: numeric('amount', { precision: 10, scale: 2 }).default('0'),
  type: integer('type').default(0),
  details: text('details').default(''),
  walletStatus: boolean('wallet_status').default(false),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  userIdx: index('wallet_history_user_idx').on(table.userId),
  providerIdx: index('wallet_history_provider_idx').on(table.providerId),
  tripIdx: index('wallet_history_trip_idx').on(table.tripId),
}));

// ============================================
// PAYMENT TRANSACTION TABLE
// ============================================
export const paymentTransactions = pgTable('payment_transactions', {
  id: serial('id').primaryKey(),
  uniqueId: integer('unique_id').unique().notNull(),
  tripId: integer('trip_id').references(() => trips.id),
  userId: integer('user_id').references(() => users.id),
  providerId: integer('provider_id').references(() => providers.id),
  paymentGateway: varchar('payment_gateway', { length: 50 }).default(''),
  transactionId: varchar('transaction_id', { length: 255 }).default(''),
  amount: numeric('amount', { precision: 10, scale: 2 }).default('0'),
  currency: varchar('currency', { length: 10 }).default(''),
  status: varchar('status', { length: 50 }).default('pending'),
  paymentMethod: varchar('payment_method', { length: 50 }).default(''),
  cardLast4: varchar('card_last4', { length: 4 }),
  errorMessage: text('error_message').default(''),
  metadata: json('metadata').$type<any>().default({}),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  tripIdx: index('payment_transactions_trip_idx').on(table.tripId),
  userIdx: index('payment_transactions_user_idx').on(table.userId),
  statusIdx: index('payment_transactions_status_idx').on(table.status),
  transactionIdx: index('payment_transactions_transaction_idx').on(table.transactionId),
}));

// ============================================
// SERVICE TYPES TABLE
// ============================================
export const serviceTypes = pgTable('service_types', {
  id: serial('id').primaryKey(),
  uniqueId: integer('unique_id').unique().notNull(),
  typeName: varchar('type_name', { length: 255 }).notNull(),
  vehicleType: integer('vehicle_type').default(0),
  cityId: integer('city_id').references(() => cities.id),
  countryId: integer('country_id').references(() => countries.id),
  baseFare: numeric('base_fare', { precision: 10, scale: 2 }).default('0'),
  perMileCharge: numeric('per_mile_charge', { precision: 10, scale: 2 }).default('0'),
  perMinuteCharge: numeric('per_minute_charge', { precision: 10, scale: 2 }).default('0'),
  minimumFare: numeric('minimum_fare', { precision: 10, scale: 2 }).default('0'),
  cancellationFee: numeric('cancellation_fee', { precision: 10, scale: 2 }).default('0'),
  commission: numeric('commission', { precision: 5, scale: 2 }).default('0'),
  icon: text('icon').default(''),
  isActive: integer('is_active').default(1),
  maxPersonCapacity: integer('max_person_capacity').default(4),
  serviceDescription: text('service_description').default(''),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  cityIdx: index('service_types_city_idx').on(table.cityId),
  activeIdx: index('service_types_active_idx').on(table.isActive),
}));

// ============================================
// ZONES TABLE
// ============================================
export const zones = pgTable('zones', {
  id: serial('id').primaryKey(),
  uniqueId: integer('unique_id').unique().notNull(),
  zoneName: varchar('zone_name', { length: 255 }).notNull(),
  cityId: integer('city_id').references(() => cities.id),
  countryId: integer('country_id').references(() => countries.id),
  zoneLocations: json('zone_locations').$type<Array<{lat: number, lng: number}>>().default([]),
  isActive: integer('is_active').default(1),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  cityIdx: index('zones_city_idx').on(table.cityId),
  activeIdx: index('zones_active_idx').on(table.isActive),
}));

// ============================================
// VEHICLES TABLE
// ============================================
export const vehicles = pgTable('vehicles', {
  id: serial('id').primaryKey(),
  uniqueId: integer('unique_id').unique().notNull(),
  vehicleType: integer('vehicle_type').default(0),
  vehicleName: varchar('vehicle_name', { length: 255 }).notNull(),
  vehicleModel: varchar('vehicle_model', { length: 255 }).default(''),
  vehicleYear: integer('vehicle_year'),
  vehicleColor: varchar('vehicle_color', { length: 100 }).default(''),
  vehiclePlateNumber: varchar('vehicle_plate_number', { length: 100 }).default(''),
  serviceTypeId: integer('service_type_id').references(() => serviceTypes.id),
  maxPersonCapacity: integer('max_person_capacity').default(4),
  icon: text('icon').default(''),
  isActive: integer('is_active').default(1),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  serviceTypeIdx: index('vehicles_service_type_idx').on(table.serviceTypeId),
  activeIdx: index('vehicles_active_idx').on(table.isActive),
}));

// ============================================
// PROVIDER VEHICLES (Many-to-Many)
// ============================================
export const providerVehicles = pgTable('provider_vehicles', {
  id: serial('id').primaryKey(),
  providerId: integer('provider_id').references(() => providers.id),
  vehicleId: integer('vehicle_id').references(() => vehicles.id),
  isPrimary: integer('is_primary').default(0),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  providerIdx: index('provider_vehicles_provider_idx').on(table.providerId),
  vehicleIdx: index('provider_vehicles_vehicle_idx').on(table.vehicleId),
}));

// ============================================
// DOCUMENTS TABLE
// ============================================
export const documents = pgTable('documents', {
  id: serial('id').primaryKey(),
  uniqueId: integer('unique_id').unique().notNull(),
  documentName: varchar('document_name', { length: 255 }).notNull(),
  documentType: varchar('document_type', { length: 100 }).default(''),
  isRequired: integer('is_required').default(1),
  isExpirable: integer('is_expirable').default(0),
  countryId: integer('country_id').references(() => countries.id),
  cityId: integer('city_id').references(() => cities.id),
  userType: varchar('user_type', { length: 50 }).default('provider'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  countryIdx: index('documents_country_idx').on(table.countryId),
  userTypeIdx: index('documents_user_type_idx').on(table.userType),
}));

// ============================================
// USER DOCUMENTS TABLE
// ============================================
export const userDocuments = pgTable('user_documents', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  providerId: integer('provider_id').references(() => providers.id),
  documentId: integer('document_id').references(() => documents.id),
  documentUrl: text('document_url').default(''),
  documentNumber: varchar('document_number', { length: 255 }).default(''),
  expiryDate: timestamp('expiry_date'),
  isVerified: integer('is_verified').default(0),
  verificationNote: text('verification_note').default(''),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  userIdx: index('user_documents_user_idx').on(table.userId),
  providerIdx: index('user_documents_provider_idx').on(table.providerId),
  documentIdx: index('user_documents_document_idx').on(table.documentId),
}));

// ============================================
// SURGE HOURS TABLE
// ============================================
export const surgeHours = pgTable('surge_hours', {
  id: serial('id').primaryKey(),
  uniqueId: integer('unique_id').unique().notNull(),
  surgeName: varchar('surge_name', { length: 255 }).notNull(),
  cityId: integer('city_id').references(() => cities.id),
  countryId: integer('country_id').references(() => countries.id),
  serviceTypeId: integer('service_type_id').references(() => serviceTypes.id),
  startTime: varchar('start_time', { length: 10 }).default(''),
  endTime: varchar('end_time', { length: 10 }).default(''),
  surgeMultiplier: numeric('surge_multiplier', { precision: 5, scale: 2 }).default('1.00'),
  dayOfWeek: json('day_of_week').$type<number[]>().default([]),
  isActive: integer('is_active').default(1),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  cityIdx: index('surge_hours_city_idx').on(table.cityId),
  serviceTypeIdx: index('surge_hours_service_type_idx').on(table.serviceTypeId),
  activeIdx: index('surge_hours_active_idx').on(table.isActive),
}));

// ============================================
// CANCELLATION REASONS TABLE
// ============================================
export const cancellationReasons = pgTable('cancellation_reasons', {
  id: serial('id').primaryKey(),
  uniqueId: integer('unique_id').unique().notNull(),
  reason: text('reason').notNull(),
  reasonType: varchar('reason_type', { length: 50 }).default('user'),
  isActive: integer('is_active').default(1),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  typeIdx: index('cancellation_reasons_type_idx').on(table.reasonType),
  activeIdx: index('cancellation_reasons_active_idx').on(table.isActive),
}));

// ============================================
// ADMIN SETTINGS TABLE
// ============================================
export const adminSettings = pgTable('admin_settings', {
  id: serial('id').primaryKey(),
  settingKey: varchar('setting_key', { length: 255 }).unique().notNull(),
  settingValue: text('setting_value').default(''),
  settingType: varchar('setting_type', { length: 50 }).default('text'),
  description: text('description').default(''),
  isEditable: integer('is_editable').default(1),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  keyIdx: index('admin_settings_key_idx').on(table.settingKey),
}));

// ============================================
// TRIP SERVICE TABLE
// ============================================
export const tripServices = pgTable('trip_services', {
  id: serial('id').primaryKey(),
  tripId: integer('trip_id').references(() => trips.id),
  serviceTypeId: integer('service_type_id').references(() => serviceTypes.id),
  cityId: integer('city_id').references(() => cities.id),
  serviceTypeName: varchar('service_type_name', { length: 255 }).default(''),
  minFare: numeric('min_fare', { precision: 10, scale: 2 }).default('0'),
  providerProfit: numeric('provider_profit', { precision: 10, scale: 2 }).default('0'),
  typename: varchar('typename', { length: 255 }).default(''),
  isCarRentalBusiness: integer('is_car_rental_business').default(0),
  carRentalIds: json('car_rental_ids').$type<number[]>().default([]),
  basePriceDistance: numeric('base_price_distance', { precision: 10, scale: 2 }).default('0'),
  basePriceTime: numeric('base_price_time', { precision: 10, scale: 2 }).default('0'),
  basePrice: numeric('base_price', { precision: 10, scale: 2 }).default('0'),
  pricePerUnitDistance: numeric('price_per_unit_distance', { precision: 10, scale: 2 }).default('0'),
  priceForTotalTime: numeric('price_for_total_time', { precision: 10, scale: 2 }).default('0'),
  priceForWaitingTime: numeric('price_for_waiting_time', { precision: 10, scale: 2 }).default('0'),
  waitingTimeStartAfterMinute: integer('waiting_time_start_after_minute').default(0),
  surgeMultiplier: numeric('surge_multiplier', { precision: 5, scale: 2 }).default('0'),
  surgeStartHour: integer('surge_start_hour').default(0),
  surgeEndHour: integer('surge_end_hour').default(0),
  isSurgeHours: integer('is_surge_hours').default(0),
  userMiscellaneousFee: numeric('user_miscellaneous_fee', { precision: 10, scale: 2 }).default('0'),
  providerMiscellaneousFee: numeric('provider_miscellaneous_fee', { precision: 10, scale: 2 }).default('0'),
  userTax: numeric('user_tax', { precision: 10, scale: 2 }).default('0'),
  providerTax: numeric('provider_tax', { precision: 10, scale: 2 }).default('0'),
  tax: numeric('tax', { precision: 10, scale: 2 }).default('0'),
  maxSpace: integer('max_space').default(0),
  cancellationFee: numeric('cancellation_fee', { precision: 10, scale: 2 }).default('0'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  tripIdx: index('trip_services_trip_idx').on(table.tripId),
  cityServiceIdx: index('trip_services_city_service_idx').on(table.cityId, table.serviceTypeId),
}));

// ============================================
// TRIP LOCATION TABLE
// ============================================
export const tripLocations = pgTable('trip_locations', {
  id: serial('id').primaryKey(),
  tripId: integer('trip_id').references(() => trips.id),
  tripUniqueId: integer('trip_unique_id'),
  providerStartTime: timestamp('provider_start_time'),
  providerStartLocationLat: numeric('provider_start_location_lat', { precision: 10, scale: 7 }),
  providerStartLocationLng: numeric('provider_start_location_lng', { precision: 10, scale: 7 }),
  startTripTime: timestamp('start_trip_time'),
  startTripLocationLat: numeric('start_trip_location_lat', { precision: 10, scale: 7 }),
  startTripLocationLng: numeric('start_trip_location_lng', { precision: 10, scale: 7 }),
  endTripTime: timestamp('end_trip_time'),
  endTripLocationLat: numeric('end_trip_location_lat', { precision: 10, scale: 7 }),
  endTripLocationLng: numeric('end_trip_location_lng', { precision: 10, scale: 7 }),
  providerStartToStartTripLocations: json('provider_start_to_start_trip_locations').$type<Array<{lat: number, lng: number}>>().default([]),
  startTripToEndTripLocations: json('start_trip_to_end_trip_locations').$type<Array<{lat: number, lng: number}>>().default([]),
  actualStartTripToEndTripLocations: json('actual_start_trip_to_end_trip_locations').$type<Array<{lat: number, lng: number}>>().default([]),
  googlePathStartLocationToPickUpLocation: text('google_path_start_location_to_pickup_location').default(''),
  googlePickUpLocationToDestinationLocation: text('google_pickup_location_to_destination_location').default(''),
  indexForThatCoveredPathInGoogle: integer('index_for_that_covered_path_in_google').default(0),
  googleTotalDistance: numeric('google_total_distance', { precision: 10, scale: 2 }).default('0'),
  googleStartTripToEndTripLocations: json('google_start_trip_to_end_trip_locations').$type<Array<{lat: number, lng: number}>>().default([]),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  tripIdx: index('trip_locations_trip_idx').on(table.tripId),
}));

// ============================================
// AIRPORTS TABLE
// ============================================
export const airports = pgTable('airports', {
  id: serial('id').primaryKey(),
  cityId: integer('city_id').references(() => cities.id),
  title: varchar('title', { length: 255 }).default(''),
  kmlzone: json('kmlzone').$type<Array<{lat: number, lng: number}>>().default([]),
  styleUrl: varchar('style_url', { length: 255 }).default(''),
  styleHash: varchar('style_hash', { length: 255 }).default(''),
  description: text('description').default(''),
  stroke: varchar('stroke', { length: 50 }).default(''),
  strokeOpacity: numeric('stroke_opacity', { precision: 3, scale: 2 }).default('0'),
  strokeWidth: numeric('stroke_width', { precision: 5, scale: 2 }).default('0'),
  fill: varchar('fill', { length: 50 }).default(''),
  fillOpacity: numeric('fill_opacity', { precision: 3, scale: 2 }).default('0'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  cityIdx: index('airports_city_idx').on(table.cityId),
}));

// ============================================
// CORPORATE (BUSINESS USER) TABLE
// ============================================
export const corporates = pgTable('corporates', {
  id: serial('id').primaryKey(),
  uniqueId: integer('unique_id').unique().notNull(),
  name: varchar('name', { length: 255 }).default(''),
  password: varchar('password', { length: 255 }).default(''),
  email: varchar('email', { length: 255 }).default(''),
  countryPhoneCode: varchar('country_phone_code', { length: 10 }).default(''),
  phone: varchar('phone', { length: 20 }).default(''),
  countryId: integer('country_id').references(() => countries.id),
  countryName: varchar('country_name', { length: 255 }).default(''),
  walletCurrencyCode: varchar('wallet_currency_code', { length: 10 }).default(''),
  stripeDoc: text('stripe_doc').default(''),
  accountId: varchar('account_id', { length: 255 }).default(''),
  bankId: varchar('bank_id', { length: 255 }).default(''),
  token: text('token').default(''),
  isApproved: integer('is_approved').default(0),
  wallet: numeric('wallet', { precision: 10, scale: 2 }).default('0'),
  refferalCode: varchar('refferal_code', { length: 50 }).default(''),
  lastTransferredDate: timestamp('last_transferred_date').defaultNow(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  phoneIdx: index('corporates_phone_idx').on(table.phone),
  emailIdx: index('corporates_email_idx').on(table.email),
}));

// ============================================
// HOTEL TABLE
// ============================================
export const hotels = pgTable('hotels', {
  id: serial('id').primaryKey(),
  uniqueId: integer('unique_id').unique().notNull(),
  hotelName: varchar('hotel_name', { length: 255 }).default(''),
  password: varchar('password', { length: 255 }).default(''),
  token: text('token').default(''),
  email: varchar('email', { length: 255 }).default(''),
  countryPhoneCode: varchar('country_phone_code', { length: 10 }).default(''),
  phone: varchar('phone', { length: 20 }).default(''),
  country: varchar('country', { length: 255 }).default(''),
  countryId: integer('country_id').references(() => countries.id),
  city: varchar('city', { length: 255 }).default(''),
  cityId: integer('city_id').references(() => cities.id),
  address: text('address').default(''),
  latitude: numeric('latitude', { precision: 10, scale: 7 }).default('22'),
  longitude: numeric('longitude', { precision: 10, scale: 7 }).default('70'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  phoneIdx: index('hotels_phone_idx').on(table.phone),
  emailIdx: index('hotels_email_idx').on(table.email),
  cityIdx: index('hotels_city_idx').on(table.cityId),
}));

// ============================================
// PARTNER TABLE
// ============================================
export const partners = pgTable('partners', {
  id: serial('id').primaryKey(),
  uniqueId: integer('unique_id').unique().notNull(),
  firstName: varchar('first_name', { length: 255 }).default(''),
  lastName: varchar('last_name', { length: 255 }).default(''),
  password: varchar('password', { length: 255 }).default(''),
  email: varchar('email', { length: 255 }).default(''),
  countryPhoneCode: varchar('country_phone_code', { length: 10 }).default(''),
  phone: varchar('phone', { length: 20 }).default(''),
  country: varchar('country', { length: 255 }).default(''),
  countryId: integer('country_id').references(() => countries.id),
  walletCurrencyCode: varchar('wallet_currency_code', { length: 10 }).default(''),
  isVehicleDocumentUploaded: boolean('is_vehicle_document_uploaded').default(false),
  cityId: integer('city_id').references(() => cities.id),
  vehicleDetail: json('vehicle_detail').$type<any[]>().default([]),
  city: varchar('city', { length: 255 }).default(''),
  address: text('address').default(''),
  picture: text('picture').default(''),
  token: text('token').default(''),
  partnerCompanyName: varchar('partner_company_name', { length: 255 }).default(''),
  governmentIdProof: text('government_id_proof').default(''),
  isApproved: integer('is_approved').default(0),
  wallet: numeric('wallet', { precision: 10, scale: 2 }).default('0'),
  refferalCode: varchar('refferal_code', { length: 50 }).default(''),
  stripeDoc: text('stripe_doc').default(''),
  accountId: varchar('account_id', { length: 255 }).default(''),
  bankId: varchar('bank_id', { length: 255 }).default(''),
  lastTransferredDate: timestamp('last_transferred_date').defaultNow(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  phoneIdx: index('partners_phone_idx').on(table.phone),
  emailIdx: index('partners_email_idx').on(table.email),
}));

// ============================================
// DISPATCHER TABLE
// ============================================
export const dispatchers = pgTable('dispatchers', {
  id: serial('id').primaryKey(),
  uniqueId: integer('unique_id').unique().notNull(),
  firstName: varchar('first_name', { length: 255 }).default(''),
  lastName: varchar('last_name', { length: 255 }).default(''),
  password: varchar('password', { length: 255 }).default(''),
  token: text('token').default(''),
  email: varchar('email', { length: 255 }).default(''),
  countryPhoneCode: varchar('country_phone_code', { length: 10 }).default(''),
  phone: varchar('phone', { length: 20 }).default(''),
  country: varchar('country', { length: 255 }).default(''),
  countryId: integer('country_id').references(() => countries.id),
  city: varchar('city', { length: 255 }).default(''),
  cityId: integer('city_id').references(() => cities.id),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  emailIdx: index('dispatchers_email_idx').on(table.email),
  phoneIdx: index('dispatchers_phone_idx').on(table.phone),
}));

// ============================================
// CARDS TABLE - Saved payment cards
// ============================================
export const cards = pgTable('cards', {
  id: serial('id').primaryKey(),
  paymentToken: varchar('payment_token', { length: 255 }).default(''),
  cardType: varchar('card_type', { length: 50 }).default(''),
  userId: integer('user_id').references(() => users.id),
  lastFour: varchar('last_four', { length: 4 }).default(''),
  customerId: varchar('customer_id', { length: 255 }).default(''),
  isDefault: integer('is_default').default(0),
  type: integer('type'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  userDefaultIdx: index('cards_user_default_idx').on(table.userId, table.isDefault),
}));

// ============================================
// BANK DETAILS TABLE - Bank account information
// ============================================
export const bankDetails = pgTable('bank_details', {
  id: serial('id').primaryKey(),
  bankHolderType: integer('bank_holder_type'),
  bankHolderId: integer('bank_holder_id'),
  uniqueId: integer('unique_id').unique().notNull(),
  bankName: varchar('bank_name', { length: 255 }),
  bankBranch: varchar('bank_branch', { length: 255 }),
  bankAccountNumber: varchar('bank_account_number', { length: 255 }),
  bankAccountHolderName: varchar('bank_account_holder_name', { length: 255 }),
  bankBeneficiaryAddress: text('bank_beneficiary_address'),
  bankUniqueCode: varchar('bank_unique_code', { length: 100 }),
  bankSwiftCode: varchar('bank_swift_code', { length: 50 }),
  isUpdated: integer('is_updated'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  holderIdx: index('bank_details_holder_idx').on(table.bankHolderType, table.bankHolderId),
}));

// ============================================
// TRANSFER HISTORY TABLE - Payment transfer records
// ============================================
export const transferHistory = pgTable('transfer_history', {
  id: serial('id').primaryKey(),
  uniqueId: integer('unique_id').unique().notNull(),
  userType: integer('user_type'),
  userId: integer('user_id'),
  countryId: integer('country_id').references(() => countries.id),
  amount: numeric('amount', { precision: 10, scale: 2 }).default('0'),
  currencyCode: varchar('currency_code', { length: 10 }).default(''),
  transferStatus: integer('transfer_status').default(0),
  transferedBy: integer('transfered_by').default(0),
  error: json('error').$type<Record<string, any>>(),
  transferId: varchar('transfer_id', { length: 255 }).default(''),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  userIdx: index('transfer_history_user_idx').on(table.userType, table.userId),
  statusIdx: index('transfer_history_status_idx').on(table.transferStatus),
}));

// ============================================
// EMERGENCY CONTACT DETAILS TABLE
// ============================================
export const emergencyContactDetails = pgTable('emergency_contact_details', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  name: varchar('name', { length: 255 }).default(''),
  phone: varchar('phone', { length: 20 }).default(''),
  isAlwaysShareRideDetail: integer('is_always_share_ride_detail').default(0),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  userPhoneIdx: index('emergency_contact_user_phone_idx').on(table.userId, table.phone),
  userShareIdx: index('emergency_contact_user_share_idx').on(table.userId, table.isAlwaysShareRideDetail),
}));

// ============================================
// INFORMATION TABLE - FAQ/General Information
// ============================================
export const information = pgTable('information', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).default(''),
  file: text('file').default(''),
  description: text('description').default(''),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

// ============================================
// LANGUAGES TABLE - Supported languages
// ============================================
export const languages = pgTable('languages', {
  id: serial('id').primaryKey(),
  uniqueId: integer('unique_id').unique().notNull(),
  name: varchar('name', { length: 100 }).default(''),
  code: varchar('code', { length: 10 }).default(''),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

// ============================================
// USER PROMO USED TABLE - Track promo code usage
// ============================================
export const userPromoUsed = pgTable('user_promo_used', {
  id: serial('id').primaryKey(),
  promoId: integer('promo_id').references(() => promoCodes.id),
  promocode: varchar('promocode', { length: 50 }).default(''),
  userId: integer('user_id').references(() => users.id),
  promoType: integer('promo_type'),
  promoValue: numeric('promo_value', { precision: 10, scale: 2 }).default('0'),
  tripId: integer('trip_id').references(() => trips.id),
  userUsedAmount: numeric('user_used_amount', { precision: 10, scale: 2 }).default('0'),
  userUsedAmountInAdminCurrency: numeric('user_used_amount_in_admin_currency', { precision: 10, scale: 2 }),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  userPromoIdx: index('user_promo_used_user_promo_idx').on(table.userId, table.promoId),
  tripIdx: index('user_promo_used_trip_idx').on(table.tripId),
}));

// ============================================
// SUPPORT TICKETS TABLE - Customer support system
// ============================================
export const supportTickets = pgTable('support_tickets', {
  id: serial('id').primaryKey(),
  ticketNumber: varchar('ticket_number', { length: 100 }).unique().notNull(),
  subject: varchar('subject', { length: 255 }).notNull(),
  description: text('description').notNull(),
  category: varchar('category', { length: 50 }).default('other'),
  priority: varchar('priority', { length: 20 }).default('medium'),
  status: varchar('status', { length: 30 }).default('open'),
  submittedByType: varchar('submitted_by_type', { length: 20 }).notNull(),
  userId: integer('user_id').references(() => users.id),
  providerId: integer('provider_id').references(() => providers.id),
  guestEmail: varchar('guest_email', { length: 255 }),
  guestName: varchar('guest_name', { length: 255 }),
  assignedTo: integer('assigned_to').references(() => admins.id),
  department: varchar('department', { length: 50 }).default('general'),
  relatedTripId: integer('related_trip_id').references(() => trips.id),
  relatedPaymentId: integer('related_payment_id').references(() => paymentTransactions.id),
  messages: json('messages').$type<Array<{
    sender_type: string;
    sender: number;
    sender_model: string;
    message: string;
    attachments: Array<{filename: string; url: string; file_type: string}>;
    is_internal_note: boolean;
    created_at: Date;
  }>>().default([]),
  tags: json('tags').$type<string[]>().default([]),
  attachments: json('attachments').$type<Array<{filename: string; url: string; file_type: string; uploaded_at: Date}>>().default([]),
  firstResponseAt: timestamp('first_response_at'),
  resolvedAt: timestamp('resolved_at'),
  closedAt: timestamp('closed_at'),
  responseTimeMinutes: numeric('response_time_minutes', { precision: 10, scale: 2 }),
  resolutionTimeHours: numeric('resolution_time_hours', { precision: 10, scale: 2 }),
  customerSatisfactionRating: integer('customer_satisfaction_rating'),
  customerFeedback: text('customer_feedback'),
  internalNotes: text('internal_notes'),
  escalated: boolean('escalated').default(false),
  escalatedAt: timestamp('escalated_at'),
  escalatedTo: integer('escalated_to').references(() => admins.id),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  ticketNumberIdx: index('support_tickets_number_idx').on(table.ticketNumber),
  statusPriorityIdx: index('support_tickets_status_priority_idx').on(table.status, table.priority),
  assignedStatusIdx: index('support_tickets_assigned_status_idx').on(table.assignedTo, table.status),
  userIdx: index('support_tickets_user_idx').on(table.userId),
  providerIdx: index('support_tickets_provider_idx').on(table.providerId),
  categoryIdx: index('support_tickets_category_idx').on(table.category),
  createdIdx: index('support_tickets_created_idx').on(table.createdAt),
}));

// ============================================
// EMAIL DETAIL TABLE - Email templates
// ============================================
export const emailDetails = pgTable('email_details', {
  id: serial('id').primaryKey(),
  emailUniqueId: integer('email_unique_id'),
  emailUniqueTitle: varchar('email_unique_title', { length: 255 }).default(''),
  emailTitle: varchar('email_title', { length: 255 }).default(''),
  emailContent: text('email_content').default(''),
  emailAdminInfo: text('email_admin_info').default('')
});

// ============================================
// SMS DETAIL TABLE - SMS templates
// ============================================
export const smsDetails = pgTable('sms_details', {
  id: serial('id').primaryKey(),
  smsUniqueId: integer('sms_unique_id'),
  smsUniqueTitle: varchar('sms_unique_title', { length: 255 }).default(''),
  smsContent: text('sms_content').default('')
});

// ============================================
// ADMIN NOTIFICATIONS TABLE
// ============================================
export const adminNotifications = pgTable('admin_notifications', {
  id: serial('id').primaryKey(),
  type: varchar('type', { length: 50 }).notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  message: text('message').notNull(),
  userId: integer('user_id').references(() => users.id),
  providerId: integer('provider_id').references(() => providers.id),
  tripId: integer('trip_id').references(() => trips.id),
  isRead: boolean('is_read').default(false),
  createdAt: timestamp('created_at').defaultNow(),
  readAt: timestamp('read_at')
}, (table) => ({
  createdIdx: index('admin_notifications_created_idx').on(table.createdAt),
  isReadIdx: index('admin_notifications_is_read_idx').on(table.isRead),
  typeIdx: index('admin_notifications_type_idx').on(table.type),
}));

// ============================================
// ADMIN NOTIFICATION SETTINGS TABLE
// ============================================
export const adminNotificationSettings = pgTable('admin_notification_settings', {
  id: serial('id').primaryKey(),
  adminId: integer('admin_id').references(() => admins.id).unique().notNull(),
  enabledNotifications: json('enabled_notifications').$type<{
    new_user: boolean;
    new_provider: boolean;
    new_trip: boolean;
    provider_approved: boolean;
    provider_rejected: boolean;
    trip_cancelled: boolean;
    payment_received: boolean;
    document_uploaded: boolean;
    problem_reported: boolean;
    trip_completed: boolean;
    provider_offline: boolean;
    low_wallet_balance: boolean;
  }>().default({
    new_user: true,
    new_provider: true,
    new_trip: true,
    provider_approved: true,
    provider_rejected: true,
    trip_cancelled: true,
    payment_received: true,
    document_uploaded: true,
    problem_reported: true,
    trip_completed: false,
    provider_offline: true,
    low_wallet_balance: false
  }),
  soundEnabled: boolean('sound_enabled').default(true),
  desktopNotifications: boolean('desktop_notifications').default(true),
  emailNotifications: boolean('email_notifications').default(false),
  notificationFrequency: varchar('notification_frequency', { length: 20 }).default('instant'),
  quietHours: json('quiet_hours').$type<{
    enabled: boolean;
    start_time: string;
    end_time: string;
  }>().default({
    enabled: false,
    start_time: '22:00',
    end_time: '08:00'
  }),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  adminIdx: index('admin_notification_settings_admin_idx').on(table.adminId),
}));

// ============================================
// PROVIDER DAILY EARNING TABLE
// ============================================
export const providerDailyEarnings = pgTable('provider_daily_earnings', {
  id: serial('id').primaryKey(),
  providerId: integer('provider_id').references(() => providers.id),
  providerType: integer('provider_type'),
  providerTypeId: integer('provider_type_id'),
  statementNumber: varchar('statement_number', { length: 100 }).default(''),
  totalDistance: numeric('total_distance', { precision: 10, scale: 2 }).default('0'),
  totalTime: numeric('total_time', { precision: 10, scale: 2 }).default('0'),
  totalWaitingTime: numeric('total_waiting_time', { precision: 10, scale: 2 }).default('0'),
  totalServiceFees: numeric('total_service_fees', { precision: 10, scale: 2 }).default('0'),
  totalServiceSurgeFees: numeric('total_service_surge_fees', { precision: 10, scale: 2 }).default('0'),
  totalServiceTaxFees: numeric('total_service_tax_fees', { precision: 10, scale: 2 }).default('0'),
  serviceTotal: numeric('service_total', { precision: 10, scale: 2 }).default('0'),
  promoReferralAmount: numeric('promo_referral_amount', { precision: 10, scale: 2 }).default('0'),
  total: numeric('total', { precision: 10, scale: 2 }).default('0'),
  totalCardPayment: numeric('total_card_payment', { precision: 10, scale: 2 }).default('0'),
  totalCashPayment: numeric('total_cash_payment', { precision: 10, scale: 2 }).default('0'),
  totalWalletPayment: numeric('total_wallet_payment', { precision: 10, scale: 2 }).default('0'),
  totalProviderServiceFees: numeric('total_provider_service_fees', { precision: 10, scale: 2 }).default('0'),
  promoReferralAmountInAdminCurrency: numeric('promo_referral_amount_in_admin_currency', { precision: 10, scale: 2 }).default('0'),
  totalCashPaymentInAdminCurrency: numeric('total_cash_payment_in_admin_currency', { precision: 10, scale: 2 }).default('0'),
  totalCardPaymentInAdminCurrency: numeric('total_card_payment_in_admin_currency', { precision: 10, scale: 2 }).default('0'),
  totalWalletPaymentInAdminCurrency: numeric('total_wallet_payment_in_admin_currency', { precision: 10, scale: 2 }).default('0'),
  totalInAdminCurrency: numeric('total_in_admin_currency', { precision: 10, scale: 2 }).default('0'),
  serviceTotalInAdminCurrency: numeric('service_total_in_admin_currency', { precision: 10, scale: 2 }).default('0'),
  totalProviderServiceFeesInAdminCurrency: numeric('total_provider_service_fees_in_admin_currency', { precision: 10, scale: 2 }).default('0'),
  totalProviderHaveCash: numeric('total_provider_have_cash', { precision: 10, scale: 2 }).default('0'),
  totalPayToProvider: numeric('total_pay_to_provider', { precision: 10, scale: 2 }).default('0'),
  dateTag: varchar('date_tag', { length: 50 }).default(''),
  dateServerTimezone: timestamp('date_server_timezone').defaultNow(),
  providerTripEarningIds: json('provider_trip_earning_ids').$type<number[]>().default([])
}, (table) => ({
  providerDateIdx: index('provider_daily_earnings_provider_date_idx').on(table.providerId, table.providerType, table.dateServerTimezone),
}));

// ============================================
// PROVIDER WEEKLY EARNING TABLE
// ============================================
export const providerWeeklyEarnings = pgTable('provider_weekly_earnings', {
  id: serial('id').primaryKey(),
  providerId: integer('provider_id').references(() => providers.id),
  providerType: integer('provider_type'),
  providerTypeId: integer('provider_type_id'),
  statementNumber: varchar('statement_number', { length: 100 }).default(''),
  totalDistance: numeric('total_distance', { precision: 10, scale: 2 }).default('0'),
  totalTime: numeric('total_time', { precision: 10, scale: 2 }).default('0'),
  totalWaitingTime: numeric('total_waiting_time', { precision: 10, scale: 2 }).default('0'),
  totalServiceFees: numeric('total_service_fees', { precision: 10, scale: 2 }).default('0'),
  totalServiceSurgeFees: numeric('total_service_surge_fees', { precision: 10, scale: 2 }).default('0'),
  totalServiceTaxFees: numeric('total_service_tax_fees', { precision: 10, scale: 2 }).default('0'),
  serviceTotal: numeric('service_total', { precision: 10, scale: 2 }).default('0'),
  promoReferralAmount: numeric('promo_referral_amount', { precision: 10, scale: 2 }).default('0'),
  total: numeric('total', { precision: 10, scale: 2 }).default('0'),
  totalCardPayment: numeric('total_card_payment', { precision: 10, scale: 2 }).default('0'),
  totalCashPayment: numeric('total_cash_payment', { precision: 10, scale: 2 }).default('0'),
  totalWalletPayment: numeric('total_wallet_payment', { precision: 10, scale: 2 }).default('0'),
  totalProviderServiceFees: numeric('total_provider_service_fees', { precision: 10, scale: 2 }).default('0'),
  promoReferralAmountInAdminCurrency: numeric('promo_referral_amount_in_admin_currency', { precision: 10, scale: 2 }).default('0'),
  totalCashPaymentInAdminCurrency: numeric('total_cash_payment_in_admin_currency', { precision: 10, scale: 2 }).default('0'),
  totalCardPaymentInAdminCurrency: numeric('total_card_payment_in_admin_currency', { precision: 10, scale: 2 }).default('0'),
  totalWalletPaymentInAdminCurrency: numeric('total_wallet_payment_in_admin_currency', { precision: 10, scale: 2 }).default('0'),
  totalInAdminCurrency: numeric('total_in_admin_currency', { precision: 10, scale: 2 }).default('0'),
  serviceTotalInAdminCurrency: numeric('service_total_in_admin_currency', { precision: 10, scale: 2 }).default('0'),
  totalProviderServiceFeesInAdminCurrency: numeric('total_provider_service_fees_in_admin_currency', { precision: 10, scale: 2 }).default('0'),
  totalProviderHaveCash: numeric('total_provider_have_cash', { precision: 10, scale: 2 }).default('0'),
  totalPayToProvider: numeric('total_pay_to_provider', { precision: 10, scale: 2 }).default('0'),
  adminPaid: numeric('admin_paid', { precision: 10, scale: 2 }).default('0'),
  remainingAmountToPaid: numeric('remaining_amount_to_paid', { precision: 10, scale: 2 }).default('0'),
  dateTag: varchar('date_tag', { length: 50 }).default(''),
  dateServerTimezone: timestamp('date_server_timezone').defaultNow(),
  startDateTag: varchar('start_date_tag', { length: 50 }).default(''),
  endDateTag: varchar('end_date_tag', { length: 50 }).default(''),
  startDateServerTimezone: timestamp('start_date_server_timezone'),
  endDateServerTimezone: timestamp('end_date_server_timezone'),
  providerDailyEarningIds: json('provider_daily_earning_ids').$type<number[]>().default([])
});

// ============================================
// RELATIONS FOR SECONDARY TABLES
// ============================================
export const countriesRelations = relations(countries, ({ many }) => ({
  cities: many(cities),
}));

export const citiesRelations = relations(cities, ({ one }) => ({
  country: one(countries, {
    fields: [cities.countryId],
    references: [countries.id],
  }),
}));

export const promoCodesRelations = relations(promoCodes, ({ one }) => ({
  country: one(countries, {
    fields: [promoCodes.countryId],
    references: [countries.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  trip: one(trips, {
    fields: [reviews.tripId],
    references: [trips.id],
  }),
  user: one(users, {
    fields: [reviews.userId],
    references: [users.id],
  }),
  provider: one(providers, {
    fields: [reviews.providerId],
    references: [providers.id],
  }),
}));

export const walletHistoryRelations = relations(walletHistory, ({ one }) => ({
  user: one(users, {
    fields: [walletHistory.userId],
    references: [users.id],
  }),
  provider: one(providers, {
    fields: [walletHistory.providerId],
    references: [providers.id],
  }),
  trip: one(trips, {
    fields: [walletHistory.tripId],
    references: [trips.id],
  }),
}));

export const paymentTransactionsRelations = relations(paymentTransactions, ({ one }) => ({
  trip: one(trips, {
    fields: [paymentTransactions.tripId],
    references: [trips.id],
  }),
  user: one(users, {
    fields: [paymentTransactions.userId],
    references: [users.id],
  }),
  provider: one(providers, {
    fields: [paymentTransactions.providerId],
    references: [providers.id],
  }),
}));

export const serviceTypesRelations = relations(serviceTypes, ({ one, many }) => ({
  city: one(cities, {
    fields: [serviceTypes.cityId],
    references: [cities.id],
  }),
  country: one(countries, {
    fields: [serviceTypes.countryId],
    references: [countries.id],
  }),
  vehicles: many(vehicles),
  providers: many(providers),
  trips: many(trips),
}));

export const zonesRelations = relations(zones, ({ one, many }) => ({
  city: one(cities, {
    fields: [zones.cityId],
    references: [cities.id],
  }),
  country: one(countries, {
    fields: [zones.countryId],
    references: [countries.id],
  }),
  providers: many(providers),
}));

export const vehiclesRelations = relations(vehicles, ({ one, many }) => ({
  serviceType: one(serviceTypes, {
    fields: [vehicles.serviceTypeId],
    references: [serviceTypes.id],
  }),
  providerVehicles: many(providerVehicles),
}));

export const providerVehiclesRelations = relations(providerVehicles, ({ one }) => ({
  provider: one(providers, {
    fields: [providerVehicles.providerId],
    references: [providers.id],
  }),
  vehicle: one(vehicles, {
    fields: [providerVehicles.vehicleId],
    references: [vehicles.id],
  }),
}));

export const documentsRelations = relations(documents, ({ one, many }) => ({
  country: one(countries, {
    fields: [documents.countryId],
    references: [countries.id],
  }),
  city: one(cities, {
    fields: [documents.cityId],
    references: [cities.id],
  }),
  userDocuments: many(userDocuments),
}));

export const userDocumentsRelations = relations(userDocuments, ({ one }) => ({
  user: one(users, {
    fields: [userDocuments.userId],
    references: [users.id],
  }),
  provider: one(providers, {
    fields: [userDocuments.providerId],
    references: [providers.id],
  }),
  document: one(documents, {
    fields: [userDocuments.documentId],
    references: [documents.id],
  }),
}));

export const surgeHoursRelations = relations(surgeHours, ({ one }) => ({
  city: one(cities, {
    fields: [surgeHours.cityId],
    references: [cities.id],
  }),
  country: one(countries, {
    fields: [surgeHours.countryId],
    references: [countries.id],
  }),
  serviceType: one(serviceTypes, {
    fields: [surgeHours.serviceTypeId],
    references: [serviceTypes.id],
  }),
}));

// No relations needed for cancellationReasons (standalone table)
// No relations needed for adminSettings (standalone table)

export const tripServicesRelations = relations(tripServices, ({ one }) => ({
  trip: one(trips, {
    fields: [tripServices.tripId],
    references: [trips.id],
  }),
  serviceType: one(serviceTypes, {
    fields: [tripServices.serviceTypeId],
    references: [serviceTypes.id],
  }),
  city: one(cities, {
    fields: [tripServices.cityId],
    references: [cities.id],
  }),
}));

export const tripLocationsRelations = relations(tripLocations, ({ one }) => ({
  trip: one(trips, {
    fields: [tripLocations.tripId],
    references: [trips.id],
  }),
}));

export const airportsRelations = relations(airports, ({ one }) => ({
  city: one(cities, {
    fields: [airports.cityId],
    references: [cities.id],
  }),
}));

export const corporatesRelations = relations(corporates, ({ one }) => ({
  country: one(countries, {
    fields: [corporates.countryId],
    references: [countries.id],
  }),
}));

export const hotelsRelations = relations(hotels, ({ one }) => ({
  country: one(countries, {
    fields: [hotels.countryId],
    references: [countries.id],
  }),
  city: one(cities, {
    fields: [hotels.cityId],
    references: [cities.id],
  }),
}));

export const partnersRelations = relations(partners, ({ one }) => ({
  country: one(countries, {
    fields: [partners.countryId],
    references: [countries.id],
  }),
  city: one(cities, {
    fields: [partners.cityId],
    references: [cities.id],
  }),
}));

export const dispatchersRelations = relations(dispatchers, ({ one }) => ({
  country: one(countries, {
    fields: [dispatchers.countryId],
    references: [countries.id],
  }),
  city: one(cities, {
    fields: [dispatchers.cityId],
    references: [cities.id],
  }),
}));

export const cardsRelations = relations(cards, ({ one }) => ({
  user: one(users, {
    fields: [cards.userId],
    references: [users.id],
  }),
}));

export const transferHistoryRelations = relations(transferHistory, ({ one }) => ({
  country: one(countries, {
    fields: [transferHistory.countryId],
    references: [countries.id],
  }),
}));

export const emergencyContactDetailsRelations = relations(emergencyContactDetails, ({ one }) => ({
  user: one(users, {
    fields: [emergencyContactDetails.userId],
    references: [users.id],
  }),
}));

export const userPromoUsedRelations = relations(userPromoUsed, ({ one }) => ({
  promo: one(promoCodes, {
    fields: [userPromoUsed.promoId],
    references: [promoCodes.id],
  }),
  user: one(users, {
    fields: [userPromoUsed.userId],
    references: [users.id],
  }),
  trip: one(trips, {
    fields: [userPromoUsed.tripId],
    references: [trips.id],
  }),
}));

export const supportTicketsRelations = relations(supportTickets, ({ one }) => ({
  user: one(users, {
    fields: [supportTickets.userId],
    references: [users.id],
  }),
  provider: one(providers, {
    fields: [supportTickets.providerId],
    references: [providers.id],
  }),
  assignedToAdmin: one(admins, {
    fields: [supportTickets.assignedTo],
    references: [admins.id],
  }),
  escalatedToAdmin: one(admins, {
    fields: [supportTickets.escalatedTo],
    references: [admins.id],
  }),
  relatedTrip: one(trips, {
    fields: [supportTickets.relatedTripId],
    references: [trips.id],
  }),
  relatedPayment: one(paymentTransactions, {
    fields: [supportTickets.relatedPaymentId],
    references: [paymentTransactions.id],
  }),
}));

export const adminNotificationsRelations = relations(adminNotifications, ({ one }) => ({
  user: one(users, {
    fields: [adminNotifications.userId],
    references: [users.id],
  }),
  provider: one(providers, {
    fields: [adminNotifications.providerId],
    references: [providers.id],
  }),
  trip: one(trips, {
    fields: [adminNotifications.tripId],
    references: [trips.id],
  }),
}));

export const adminNotificationSettingsRelations = relations(adminNotificationSettings, ({ one }) => ({
  admin: one(admins, {
    fields: [adminNotificationSettings.adminId],
    references: [admins.id],
  }),
}));

export const providerDailyEarningsRelations = relations(providerDailyEarnings, ({ one }) => ({
  provider: one(providers, {
    fields: [providerDailyEarnings.providerId],
    references: [providers.id],
  }),
}));

export const providerWeeklyEarningsRelations = relations(providerWeeklyEarnings, ({ one }) => ({
  provider: one(providers, {
    fields: [providerWeeklyEarnings.providerId],
    references: [providers.id],
  }),
}));

export const blogCategories = pgTable('blog_categories', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  slug: varchar('slug', { length: 100 }).unique().notNull(),
  description: text('description').default(''),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  slugIdx: index('blog_categories_slug_idx').on(table.slug),
  nameIdx: index('blog_categories_name_idx').on(table.name),
}));

export const blogPosts = pgTable('blog_posts', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).unique().notNull(),
  content: text('content').notNull(),
  excerpt: text('excerpt').default(''),
  featuredImage: text('featured_image').default(''),
  categoryId: integer('category_id').references(() => blogCategories.id),
  authorId: integer('author_id').references(() => admins.id),
  status: varchar('status', { length: 20 }).default('draft'),
  views: integer('views').default(0),
  metaTitle: varchar('meta_title', { length: 255 }).default(''),
  metaDescription: text('meta_description').default(''),
  metaKeywords: text('meta_keywords').default(''),
  publishedAt: timestamp('published_at'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  slugIdx: index('blog_posts_slug_idx').on(table.slug),
  statusIdx: index('blog_posts_status_idx').on(table.status, table.publishedAt),
  categoryIdx: index('blog_posts_category_idx').on(table.categoryId),
  authorIdx: index('blog_posts_author_idx').on(table.authorId),
}));

export const blogTags = pgTable('blog_tags', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 50 }).notNull(),
  slug: varchar('slug', { length: 50 }).unique().notNull(),
  createdAt: timestamp('created_at').defaultNow()
}, (table) => ({
  slugIdx: index('blog_tags_slug_idx').on(table.slug),
}));

export const blogPostTags = pgTable('blog_post_tags', {
  id: serial('id').primaryKey(),
  postId: integer('post_id').references(() => blogPosts.id).notNull(),
  tagId: integer('tag_id').references(() => blogTags.id).notNull(),
  createdAt: timestamp('created_at').defaultNow()
}, (table) => ({
  postTagIdx: index('blog_post_tags_idx').on(table.postId, table.tagId),
}));

export const blogCategoriesRelations = relations(blogCategories, ({ many }) => ({
  posts: many(blogPosts),
}));

export const blogPostsRelations = relations(blogPosts, ({ one, many }) => ({
  category: one(blogCategories, {
    fields: [blogPosts.categoryId],
    references: [blogCategories.id],
  }),
  author: one(admins, {
    fields: [blogPosts.authorId],
    references: [admins.id],
  }),
  postTags: many(blogPostTags),
}));

export const blogTagsRelations = relations(blogTags, ({ many }) => ({
  postTags: many(blogPostTags),
}));

export const blogPostTagsRelations = relations(blogPostTags, ({ one }) => ({
  post: one(blogPosts, {
    fields: [blogPostTags.postId],
    references: [blogPosts.id],
  }),
  tag: one(blogTags, {
    fields: [blogPostTags.tagId],
    references: [blogTags.id],
  }),
}));
