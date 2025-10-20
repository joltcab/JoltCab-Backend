/**
 * PAYMENTS CONTROLLER - MIGRATED TO POSTGRESQL
 * 
 * Original: app/controllers/payments.js (MongoDB)
 * Migrated: PostgreSQL with Drizzle ORM
 */

const { db } = require('../db');
const { cards } = require('../db/schema');
const { eq, and } = require('drizzle-orm');

require('./constant');
const utils = require('./utils');
const console = require('./console');

/**
 * Process payment on selected payment gateway
 * 
 * CHANGES:
 * - Card.findOne() → db.select().from(cards).where()
 * - Async/await throughout
 * - Better error handling
 * - Type-safe queries
 */
exports.pay_payment_on_selected_payment_gateway = async function (payment_gateway_type, user_id, charges, currency_code, response) {
  try {
    // Only Stripe is supported
    if (payment_gateway_type != Number(constant_json.PAYMENT_BY_STRIPE)) {
      return response({
        success: false,
        payment_error: 'UNSUPPORTED_GATEWAY',
        payment_error_message: 'Only Stripe is currently supported'
      });
    }

    // Find user's default card
    // NOTE: isDefault is stored as integer (1 or 0) in PostgreSQL, not boolean
    const userCards = await db
      .select()
      .from(cards)
      .where(
        and(
          eq(cards.userId, user_id),
          eq(cards.isDefault, 1)  // Use 1 instead of true
        )
      )
      .limit(1);

    const card = userCards[0];

    if (!card) {
      return response({
        success: false,
        payment_error: 'NO_CARD',
        payment_error_message: 'No default card found. Please add a payment method first.'
      });
    }

    // Initialize Stripe
    const stripe = require("stripe")(setting_detail.stripe_secret_key);
    const amount = Math.round(charges * 100); // Convert to cents

    try {
      // Create Stripe charge
      const charge = await stripe.charges.create({
        amount: amount,
        currency: currency_code,
        customer: card.customerId,
        description: `JoltCab payment for user ${user_id}`
      });

      if (charge && charge.id) {
        const payment_transaction = {
          transaction_type: "stripe",
          transaction_info: {
            id: charge.id,
            balance_transaction: charge.balance_transaction,
            source: {
              id: charge.source.id
            }
          }
        };

        return response({
          success: true,
          payment_transaction: payment_transaction,
          charges: amount
        });
      } else {
        return response({
          success: false,
          payment_error: 'CHARGE_FAILED',
          payment_error_message: 'Failed to create Stripe charge'
        });
      }

    } catch (stripeError) {
      console.error('Stripe payment error:', stripeError);
      
      return response({
        success: false,
        payment_error: stripeError.type || 'STRIPE_ERROR',
        payment_error_message: utils.paymentError(stripeError)
      });
    }

  } catch (error) {
    console.error('Payment processing error:', error);
    
    return response({
      success: false,
      payment_error: 'SERVER_ERROR',
      payment_error_message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error during payment processing'
    });
  }
};

/**
 * IMPROVEMENTS OVER MONGO VERSION:
 * 
 * 1. Type Safety - Drizzle provides compile-time type checking
 * 2. Better Error Handling - Try/catch at multiple levels
 * 3. Async/Await - No callback hell
 * 4. Stripe API - Using Promises API instead of callbacks
 * 5. Validation - Gateway type validation before processing
 * 6. Logging - Better error logging with console module
 * 7. Environment Awareness - Different error messages for dev/prod
 * 8. Comments - Clear documentation
 */
