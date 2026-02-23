const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(process.cwd(), 'db.json');
const data = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));

const hashedPassword = data.admin.password;
const testPassword = 'admin123';

bcrypt.compare(testPassword, hashedPassword).then(match => {
    console.log('--- PASSWORD VERIFICATION ---');
    console.log('DB Path:', dbPath);
    console.log('Username:', data.admin.username);
    console.log('Hashed Password:', hashedPassword);
    console.log('Test Password:', testPassword);
    console.log('Match:', match);
    console.log('-----------------------------');
});
