// Test setup file
const mongoose = require('mongoose');

// Set test environment
process.env.NODE_ENV = 'test';

// Mock Stripe
jest.mock('stripe', () => {
    return jest.fn(() => ({
        charges: {
            create: jest.fn((params, callback) => {
                // Mock successful charge
                callback(null, {
                    id: 'ch_test123',
                    amount: params.amount,
                    currency: params.currency,
                    customer: params.customer,
                    status: 'succeeded'
                });
            })
        },
        customers: {
            create: jest.fn((params, callback) => {
                callback(null, {
                    id: 'cus_test123',
                    email: params.description
                });
            })
        }
    }));
});

// Setup test database connection
beforeAll(async () => {
    const mongoUri = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/joltcab_test';
    await mongoose.connect(mongoUri, {
        useNewUrlParser: true,
        useUnifiedTopology: true
    });
});

// Cleanup after all tests
afterAll(async () => {
    await mongoose.connection.close();
});
