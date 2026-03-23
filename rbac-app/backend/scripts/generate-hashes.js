// Script to generate bcrypt password hashes for default users
// Run this with: node scripts/generate-hashes.js

const bcrypt = require('bcrypt');

async function generateHashes() {
    const saltRounds = 10;
    
    const passwords = {
        'admin123': await bcrypt.hash('admin123', saltRounds),
        'manager123': await bcrypt.hash('manager123', saltRounds),
        'user123': await bcrypt.hash('user123', saltRounds)
    };
    
    console.log('=== Bcrypt Password Hashes ===\n');
    console.log('admin123:', passwords['admin123']);
    console.log('manager123:', passwords['manager123']);
    console.log('user123:', passwords['user123']);
    
    console.log('\n=== SQL Update Statements ===\n');
    console.log(`UPDATE users SET password = '${passwords['admin123']}' WHERE username = 'admin';`);
    console.log(`UPDATE users SET password = '${passwords['manager123']}' WHERE username = 'manager';`);
    console.log(`UPDATE users SET password = '${passwords['user123']}' WHERE username = 'user';`);
}

generateHashes().catch(console.error);
