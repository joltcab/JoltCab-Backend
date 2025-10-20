// Stripe Payment Gateway Configuration
// https://stripe.com/docs/api

const stripe = require('stripe');

// Initialize Stripe
const initStripe = () => {
    const apiKey = process.env.STRIPE_SECRET_KEY;
    
    if (!apiKey) {
        console.warn('⚠️  Stripe API key not configured');
        console.warn('   Set STRIPE_SECRET_KEY environment variable');
        return null;
    }

    try {
        const stripeClient = stripe(apiKey, {
            apiVersion: '2024-12-18.acacia',
        });
        
        console.log('✓ Stripe initialized for payment processing');
        return stripeClient;
    } catch (error) {
        console.error('✗ Error initializing Stripe:', error.message);
        return null;
    }
};

module.exports = initStripe();
