#!/usr/bin/env node

/**
 * Setup Admin Firebase UID
 * 
 * This script helps you set the admin Firebase UID in the database.
 * 
 * Usage:
 *   node scripts/setup-admin-uid.js YOUR_FIREBASE_UID
 * 
 * To get your Firebase UID:
 *   1. Go to the admin login page
 *   2. Open browser console (F12)
 *   3. Click "Sign in with Google"
 *   4. Your UID will be shown in the error message or console
 */

const mongoose = require('mongoose');

// Check if UID is provided
if (process.argv.length < 3) {
    console.error('\n❌ Error: Firebase UID is required\n');
    console.log('Usage: node scripts/setup-admin-uid.js YOUR_FIREBASE_UID\n');
    console.log('To get your Firebase UID:');
    console.log('  1. Go to the admin login page');
    console.log('  2. Open browser console (F12)');
    console.log('  3. Click "Sign in with Google"');
    console.log('  4. Your UID will be shown in the error message or console\n');
    process.exit(1);
}

const firebaseUID = process.argv[2];

console.log('\n🔧 Setting up Admin Firebase UID...\n');
console.log('Firebase UID:', firebaseUID);

// Connect to MongoDB
const mongooseConfig = require('../config/mongoose');
const db = mongooseConfig();

// Wait for connection
mongoose.connection.on('connected', async () => {
    console.log('✓ Connected to MongoDB\n');
    
    try {
        const Settings = mongoose.model('settings');
        
        // Check if settings exist
        let settings = await Settings.findOne({});
        
        if (!settings) {
            console.log('⚠️  No settings found in database. Creating new settings...');
            settings = new Settings();
        }
        
        // Update admin Firebase UID
        settings.admin_firebase_uid = firebaseUID;
        await settings.save();
        
        console.log('✅ Admin Firebase UID has been set successfully!\n');
        console.log('You can now log in with Google using this account.\n');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Error updating settings:', error.message);
        process.exit(1);
    }
});

mongoose.connection.on('error', (err) => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
});
