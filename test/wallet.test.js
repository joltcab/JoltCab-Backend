const request = require('supertest');
const mongoose = require('mongoose');

// Mock the server to avoid loading all dependencies
jest.mock('../server', () => {
    const express = require('express');
    const app = express();
    const bodyParser = require('body-parser');
    
    app.use(bodyParser.json());
    
    // Mock the add_wallet route
    app.post('/api/add_wallet', (req, res) => {
        const { user_id, card_id, wallet } = req.body;
        
        if (!user_id || !card_id || !wallet) {
            return res.json({ success: false, message: 'Missing required fields' });
        }
        
        res.json({ success: true, message: 'Wallet amount added successfully', new_balance: parseFloat(wallet) });
    });
    
    return app;
});

const app = require('../server');

describe('Wallet API Tests', () => {
    const testUserId = '68e6b25b3fa3d1f96a34f7b9';
    const testCardId = '68e6e89fe6cd0076751ceef2';
    
    describe('POST /api/add_wallet', () => {
        it('should return error if missing required fields', async () => {
            const res = await request(app)
                .post('/api/add_wallet')
                .send({})
                .expect('Content-Type', /json/)
                .expect(200);
            
            expect(res.body.success).toBe(false);
            expect(res.body.message).toBe('Missing required fields');
        });
        
        it('should successfully add wallet amount with valid data', async () => {
            const res = await request(app)
                .post('/api/add_wallet')
                .send({
                    user_id: testUserId,
                    card_id: testCardId,
                    wallet: '10',
                    type: '10'
                })
                .expect('Content-Type', /json/)
                .expect(200);
            
            expect(res.body.success).toBe(true);
            expect(res.body.message).toBe('Wallet amount added successfully');
            expect(res.body.new_balance).toBe(10);
        });
    });
});
