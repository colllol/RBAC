// Script to setup default users with proper bcrypt passwords
// Run this after setting up the database to configure the demo accounts
// Usage: node scripts/setup-users.js

const bcrypt = require('bcrypt');
const db = require('../config/database');

async function setupUsers() {
    try {
        console.log('Setting up default users...\n');
        
        // Generate bcrypt hashes
        const saltRounds = 10;
        const adminHash = await bcrypt.hash('admin123', saltRounds);
        const managerHash = await bcrypt.hash('manager123', saltRounds);
        const userHash = await bcrypt.hash('user123', saltRounds);
        
        console.log('Generated password hashes:');
        console.log('Admin hash:', adminHash);
        console.log('Manager hash:', managerHash);
        console.log('User hash:', userHash);
        console.log();
        
        // Update users in database
        await db.query('UPDATE users SET password = ? WHERE username = ?', [adminHash, 'admin']);
        await db.query('UPDATE users SET password = ? WHERE username = ?', [managerHash, 'manager']);
        await db.query('UPDATE users SET password = ? WHERE username = ?', [userHash, 'user']);
        
        console.log('✓ Users updated successfully!');
        console.log();
        console.log('Default login credentials:');
        console.log('  Username: admin    Password: admin123');
        console.log('  Username: manager  Password: manager123');
        console.log('  Username: user     Password: user123');
        console.log();
        
        process.exit(0);
    } catch (error) {
        console.error('Error setting up users:', error.message);
        console.error('Make sure:');
        console.error('  1. MySQL is running');
        console.error('  2. Database credentials in .env are correct');
        console.error('  3. The database schema has been created');
        process.exit(1);
    }
}

setupUsers();
