const db = require('../config/database');

async function checkTables() {
    try {
        console.log('Checking tables...\n');

        // Check roles table
        const [roles] = await db.query('SELECT * FROM roles');
        console.log('Roles:', roles);

        // Check permissions table
        const [permissions] = await db.query('SELECT id, name FROM permissions');
        console.log('Permissions:', permissions);

        // Check table engine
        const [engine] = await db.query(`
            SELECT TABLE_NAME, ENGINE 
            FROM information_schema.TABLES 
            WHERE TABLE_SCHEMA = 'rbac_db' 
            AND TABLE_NAME IN ('roles', 'permissions', 'role_permissions')
        `);
        console.log('\nTable engines:', engine);

        // Check foreign keys
        const [fks] = await db.query(`
            SELECT 
                TABLE_NAME,
                COLUMN_NAME,
                CONSTRAINT_NAME,
                REFERENCED_TABLE_NAME,
                REFERENCED_COLUMN_NAME
            FROM information_schema.KEY_COLUMN_USAGE
            WHERE TABLE_SCHEMA = 'rbac_db'
            AND TABLE_NAME = 'role_permissions'
        `);
        console.log('\nForeign keys:', fks);

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkTables();
