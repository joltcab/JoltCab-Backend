const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/joltcab');

const settingsSchema = new mongoose.Schema({}, { strict: false });
const Settings = mongoose.model('settings', settingsSchema);

async function setupFirebaseUID() {
    try {
        const uid = 'ekdISmrCcMQyF1lDEvrOdX4hSnp2';
        const email = 'joltcab@gmail.com';
        
        console.log('🔧 Setting up Firebase Admin UID...');
        console.log('UID:', uid);
        console.log('Email:', email);
        
        const settings = await Settings.findOne({});
        
        if (!settings) {
            console.log('❌ No settings found in database');
            process.exit(1);
        }
        
        // Add Firebase admin to the array
        if (!settings.firebase_admins) {
            settings.firebase_admins = [];
        }
        
        // Remove existing entry if any
        settings.firebase_admins = settings.firebase_admins.filter(admin => admin.uid !== uid);
        
        // Add new admin
        settings.firebase_admins.push({
            uid: uid,
            email: email,
            name: 'Admin',
            role: 'super_admin',
            permissions: {
                dashboard: true,
                users: true,
                providers: true,
                trips: true,
                settings: true,
                reports: true,
                payments: true
            },
            is_active: true,
            created_at: new Date()
        });
        
        await settings.save();
        
        console.log('✅ Firebase Admin UID configured successfully!');
        console.log('');
        console.log('You can now login with:');
        console.log('- Google Sign In (joltcab@gmail.com)');
        console.log('- Or traditional login (admin@joltcab.com / admin123)');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

setupFirebaseUID();
