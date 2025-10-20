/**
 * Seed default roles and permissions
 */

const mongoose = require('mongoose');
const Role = require('../app/models/role');
const envConfig = require('../config/env-loader');

mongoose.connect(envConfig.database.mongodb, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000
});

const defaultRoles = [
    {
        name: 'super_admin',
        display_name: 'Super Administrator',
        description: 'Full system access with all permissions',
        level: 100,
        is_system_role: true,
        permissions: [
            { resource: 'dashboard', actions: ['read'] },
            { resource: 'users', actions: ['create', 'read', 'update', 'delete', 'export', 'approve'] },
            { resource: 'providers', actions: ['create', 'read', 'update', 'delete', 'export', 'approve'] },
            { resource: 'trips', actions: ['create', 'read', 'update', 'delete', 'export'] },
            { resource: 'payments', actions: ['create', 'read', 'update', 'delete', 'export'] },
            { resource: 'settings', actions: ['create', 'read', 'update', 'delete'] },
            { resource: 'reports', actions: ['read', 'export'] },
            { resource: 'notifications', actions: ['create', 'read', 'update', 'delete'] },
            { resource: 'promo_codes', actions: ['create', 'read', 'update', 'delete'] },
            { resource: 'reviews', actions: ['read', 'update', 'delete'] },
            { resource: 'support_tickets', actions: ['create', 'read', 'update', 'delete'] },
            { resource: 'tasks', actions: ['create', 'read', 'update', 'delete'] },
            { resource: 'analytics', actions: ['read', 'export'] },
            { resource: 'countries', actions: ['create', 'read', 'update', 'delete'] },
            { resource: 'cities', actions: ['create', 'read', 'update', 'delete'] },
            { resource: 'vehicles', actions: ['create', 'read', 'update', 'delete'] },
            { resource: 'documents', actions: ['create', 'read', 'update', 'delete', 'approve'] }
        ]
    },
    {
        name: 'admin',
        display_name: 'Administrator',
        description: 'General admin access with most permissions',
        level: 80,
        is_system_role: true,
        permissions: [
            { resource: 'dashboard', actions: ['read'] },
            { resource: 'users', actions: ['read', 'update', 'export'] },
            { resource: 'providers', actions: ['read', 'update', 'export', 'approve'] },
            { resource: 'trips', actions: ['read', 'update', 'export'] },
            { resource: 'payments', actions: ['read', 'export'] },
            { resource: 'settings', actions: ['read'] },
            { resource: 'reports', actions: ['read', 'export'] },
            { resource: 'notifications', actions: ['create', 'read'] },
            { resource: 'promo_codes', actions: ['create', 'read', 'update'] },
            { resource: 'reviews', actions: ['read', 'update'] },
            { resource: 'support_tickets', actions: ['create', 'read', 'update'] },
            { resource: 'tasks', actions: ['create', 'read', 'update'] },
            { resource: 'analytics', actions: ['read'] },
            { resource: 'countries', actions: ['read'] },
            { resource: 'cities', actions: ['read', 'update'] },
            { resource: 'vehicles', actions: ['read', 'update'] },
            { resource: 'documents', actions: ['read', 'approve'] }
        ]
    },
    {
        name: 'support_manager',
        display_name: 'Support Manager',
        description: 'Manage customer support and tickets',
        level: 60,
        is_system_role: true,
        permissions: [
            { resource: 'dashboard', actions: ['read'] },
            { resource: 'users', actions: ['read', 'update'] },
            { resource: 'providers', actions: ['read', 'update'] },
            { resource: 'trips', actions: ['read', 'update'] },
            { resource: 'support_tickets', actions: ['create', 'read', 'update', 'delete'] },
            { resource: 'tasks', actions: ['create', 'read', 'update'] },
            { resource: 'notifications', actions: ['create', 'read'] },
            { resource: 'reviews', actions: ['read', 'update'] },
            { resource: 'reports', actions: ['read'] }
        ]
    },
    {
        name: 'support_agent',
        display_name: 'Support Agent',
        description: 'Handle customer support tickets',
        level: 40,
        is_system_role: true,
        permissions: [
            { resource: 'dashboard', actions: ['read'] },
            { resource: 'users', actions: ['read'] },
            { resource: 'providers', actions: ['read'] },
            { resource: 'trips', actions: ['read'] },
            { resource: 'support_tickets', actions: ['create', 'read', 'update'] },
            { resource: 'tasks', actions: ['read', 'update'] },
            { resource: 'reviews', actions: ['read'] }
        ]
    },
    {
        name: 'operations_manager',
        display_name: 'Operations Manager',
        description: 'Manage day-to-day operations',
        level: 70,
        is_system_role: true,
        permissions: [
            { resource: 'dashboard', actions: ['read'] },
            { resource: 'users', actions: ['read', 'update', 'export'] },
            { resource: 'providers', actions: ['read', 'update', 'export', 'approve'] },
            { resource: 'trips', actions: ['read', 'update', 'export'] },
            { resource: 'payments', actions: ['read', 'export'] },
            { resource: 'promo_codes', actions: ['create', 'read', 'update', 'delete'] },
            { resource: 'tasks', actions: ['create', 'read', 'update'] },
            { resource: 'analytics', actions: ['read', 'export'] },
            { resource: 'cities', actions: ['create', 'read', 'update'] },
            { resource: 'vehicles', actions: ['create', 'read', 'update'] }
        ]
    },
    {
        name: 'finance_manager',
        display_name: 'Finance Manager',
        description: 'Manage payments and financial reports',
        level: 65,
        is_system_role: true,
        permissions: [
            { resource: 'dashboard', actions: ['read'] },
            { resource: 'users', actions: ['read'] },
            { resource: 'providers', actions: ['read'] },
            { resource: 'trips', actions: ['read', 'export'] },
            { resource: 'payments', actions: ['create', 'read', 'update', 'export'] },
            { resource: 'reports', actions: ['read', 'export'] },
            { resource: 'analytics', actions: ['read', 'export'] }
        ]
    },
    {
        name: 'analyst',
        display_name: 'Data Analyst',
        description: 'View reports and analytics',
        level: 30,
        is_system_role: true,
        permissions: [
            { resource: 'dashboard', actions: ['read'] },
            { resource: 'users', actions: ['read', 'export'] },
            { resource: 'providers', actions: ['read', 'export'] },
            { resource: 'trips', actions: ['read', 'export'] },
            { resource: 'payments', actions: ['read', 'export'] },
            { resource: 'reports', actions: ['read', 'export'] },
            { resource: 'analytics', actions: ['read', 'export'] },
            { resource: 'reviews', actions: ['read'] }
        ]
    },
    {
        name: 'moderator',
        display_name: 'Content Moderator',
        description: 'Review and moderate content',
        level: 20,
        is_system_role: true,
        permissions: [
            { resource: 'dashboard', actions: ['read'] },
            { resource: 'users', actions: ['read'] },
            { resource: 'providers', actions: ['read'] },
            { resource: 'reviews', actions: ['read', 'update', 'delete'] },
            { resource: 'documents', actions: ['read', 'approve'] }
        ]
    }
];

async function seedRoles() {
    try {
        console.log('🌱 Seeding default roles...\n');
        
        for (const roleData of defaultRoles) {
            const existing = await Role.findOne({ name: roleData.name });
            
            if (existing) {
                // Update existing system role
                if (existing.is_system_role) {
                    await Role.updateOne({ name: roleData.name }, roleData);
                    console.log(`✅ Updated role: ${roleData.display_name}`);
                } else {
                    console.log(`⚠️  Skipped (custom role exists): ${roleData.display_name}`);
                }
            } else {
                // Create new role
                await Role.create(roleData);
                console.log(`✅ Created role: ${roleData.display_name}`);
            }
        }
        
        console.log('\n✅ Roles seeded successfully!');
        
        // Display summary
        const allRoles = await Role.find({ is_active: true }).sort({ level: -1 });
        console.log('\n📊 Available Roles:');
        console.log('─'.repeat(80));
        allRoles.forEach(role => {
            const permCount = role.permissions.length;
            console.log(`${role.display_name.padEnd(30)} | Level: ${String(role.level).padStart(3)} | Permissions: ${permCount}`);
        });
        console.log('─'.repeat(80));
        
    } catch (error) {
        console.error('❌ Error seeding roles:', error);
    } finally {
        await mongoose.connection.close();
        console.log('\n✨ Database connection closed');
        process.exit(0);
    }
}

seedRoles();
