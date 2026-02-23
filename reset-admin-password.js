const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'lib', 'data', 'db.json');

try {
    const data = fs.readFileSync(dbPath, 'utf8');
    const db = JSON.parse(data);

    const password = 'admin123';
    // Sync version for script
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(password, salt);

    // Ensure structure
    if (!db.admin) db.admin = { username: 'admin' };

    db.admin.username = 'admin';
    db.admin.password = hash;

    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
    console.log('SUCCESS: Admin password reset to "admin123" with valid hash.');
    console.log('New Hash:', hash);

} catch (error) {
    console.error('ERROR:', error);
}
