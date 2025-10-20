// Modern Stripe Payment Service
const stripe = require('../../config/stripe');

class StripeService {
    /**
     * Create a Payment Intent
     * @param {Object} options - Payment options
     * @param {number} options.amount - Amount in cents
     * @param {string} options.currency - Currency (default: USD)
     * @param {Object} options.customer - Customer information
     * @param {Object} options.metadata - Additional metadata
     */
    async createPaymentIntent({ amount, currency = 'USD', customer = {}, metadata = {} }) {
        if (!stripe) {
            throw new Error('Stripe not initialized. Set STRIPE_SECRET_KEY');
        }

        try {
            const paymentIntentData = {
                amount: amount,
                currency: currency.toLowerCase(),
                description: metadata.description || 'Ride payment',
                metadata: {
                    ...(customer.name && { customer_name: customer.name }),
                    ...(customer.email && { customer_email: customer.email }),
                    ...metadata
                },
                automatic_payment_methods: {
                    enabled: true,
                },
            };

            const paymentIntent = await stripe.paymentIntents.create(paymentIntentData);

            return {
                success: true,
                payment_intent_id: paymentIntent.id,
                client_secret: paymentIntent.client_secret,
                status: paymentIntent.status,
                amount: paymentIntent.amount,
                currency: paymentIntent.currency
            };
        } catch (error) {
            console.error('Stripe create payment intent error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Create a Customer
     */
    async createCustomer({ name, email, phone, metadata = {} }) {
        if (!stripe) {
            throw new Error('Stripe not initialized');
        }

        try {
            const customer = await stripe.customers.create({
                name: name,
                email: email,
                phone: phone,
                metadata: metadata
            });

            return {
                success: true,
                customer_id: customer.id,
                customer: customer
            };
        } catch (error) {
            console.error('Stripe create customer error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Attach Payment Method to Customer
     */
    async attachPaymentMethod({ payment_method_id, customer_id }) {
        if (!stripe) {
            throw new Error('Stripe not initialized');
        }

        try {
            const paymentMethod = await stripe.paymentMethods.attach(
                payment_method_id,
                { customer: customer_id }
            );

            return {
                success: true,
                payment_method: paymentMethod
            };
        } catch (error) {
            console.error('Stripe attach payment method error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Create a Charge (one-time payment)
     */
    async createCharge({ amount, currency = 'USD', source, customer, metadata = {} }) {
        if (!stripe) {
            throw new Error('Stripe not initialized');
        }

        try {
            const charge = await stripe.charges.create({
                amount: amount,
                currency: currency.toLowerCase(),
                source: source,
                description: metadata.description || 'Ride payment',
                metadata: metadata
            });

            return {
                success: true,
                charge_id: charge.id,
                status: charge.status,
                amount: charge.amount,
                receipt_url: charge.receipt_url
            };
        } catch (error) {
            console.error('Stripe create charge error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Create a Refund
     */
    async createRefund({ payment_intent_id, amount, reason = 'requested_by_customer' }) {
        if (!stripe) {
            throw new Error('Stripe not initialized');
        }

        try {
            const refund = await stripe.refunds.create({
                payment_intent: payment_intent_id,
                amount: amount,
                reason: reason
            });

            return {
                success: true,
                refund_id: refund.id,
                status: refund.status,
                amount: refund.amount
            };
        } catch (error) {
            console.error('Stripe create refund error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Verify payment status
     */
    async verifyPayment(payment_intent_id) {
        if (!stripe) {
            throw new Error('Stripe not initialized');
        }

        try {
            const paymentIntent = await stripe.paymentIntents.retrieve(payment_intent_id);
            
            return {
                success: true,
                status: paymentIntent.status,
                amount: paymentIntent.amount,
                payment_intent: paymentIntent
            };
        } catch (error) {
            console.error('Stripe verify payment error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Create Checkout Session (for hosted checkout)
     */
    async createCheckoutSession({ amount, currency = 'USD', customer = {}, success_url, cancel_url, metadata = {} }) {
        if (!stripe) {
            throw new Error('Stripe not initialized');
        }

        try {
            const sessionData = {
                payment_method_types: ['card'],
                line_items: [
                    {
                        price_data: {
                            currency: currency.toLowerCase(),
                            product_data: {
                                name: metadata.description || 'Ride Payment',
                            },
                            unit_amount: amount,
                        },
                        quantity: 1,
                    },
                ],
                mode: 'payment',
                success_url: success_url,
                cancel_url: cancel_url,
                metadata: metadata
            };

            // Only add customer_email if provided
            if (customer.email) {
                sessionData.customer_email = customer.email;
            }

            const session = await stripe.checkout.sessions.create(sessionData);

            return {
                success: true,
                session_id: session.id,
                url: session.url
            };
        } catch (error) {
            console.error('Stripe create checkout session error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }
}

module.exports = new StripeService();
