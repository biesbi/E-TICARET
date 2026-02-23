const bcrypt = require('bcryptjs');
const fs = require('fs');

async function fix() {
    const pass = 'admin123';
    const hash = await bcrypt.hash(pass, 10);
    console.log('New Hash:', hash);
    const match = await bcrypt.compare(pass, hash);
    console.log('Verified Match:', match);

    fs.writeFileSync('new-hash.txt', hash);
}

fix();
