#!/usr/bin/env node

const mongoose = require('mongoose');
require('dotenv').config();

async function checkSettings() {
    try {
        const mongoUri = process.env.MONGODB_URI;
        console.log('Connecting to MongoDB...');
        
        await mongoose.connect(mongoUri, {
            maxPoolSize: 10,
            serverSelectionTimeoutMS: 30000
        });
        
        console.log('✅ Connected');
        
        const Settings = mongoose.model('settings', new mongoose.Schema({}, { strict: false }));
        
        const count = await Settings.countDocuments({});
        console.log(`📊 Total settings documents: ${count}`);
        
        if (count > 0) {
            const settings = await Settings.findOne({});
            console.log('📄 Settings document found:');
            console.log('   ID:', settings._id);
            console.log('   App name:', settings.app_name || '(not set)');
            console.log('   Firebase admins:', settings.firebase_admins?.length || 0);
            console.log('   Admin UID (legacy):', settings.admin_firebase_uid || '(not set)');
        } else {
            console.log('❌ No settings document found');
        }
        
        await mongoose.connection.close();
        process.exit(0);
        
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

checkSettings();
