const crypto = require('crypto');

const hashPassword = (pwd) => new Promise((res, rej) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.pbkdf2(pwd, salt, 210000, 64, 'sha512', (err, derivedKey) => {
        if (err) rej(err); else res(`${salt}:210000:${derivedKey.toString('hex')}`);
    });
});

const verifyPassword = (pwd, hashStr) => new Promise((res, rej) => {
    const parts = hashStr.split(':');
    if (parts.length !== 3) return res(pwd === hashStr);
    crypto.pbkdf2(pwd, parts[0], parseInt(parts[1], 10), 64, 'sha512', (err, key) => {
        if (err) return rej(err);
        const a = Buffer.from(key.toString('hex'));
        const b = Buffer.from(parts[2]);
        res(a.length === b.length && crypto.timingSafeEqual(a, b));
    });
});

(async () => {
    console.log("Testing plaintext:", await verifyPassword("mypass", "mypass"));
    console.log("Testing plaintext wrong:", await verifyPassword("mypass", "wrong"));

    const hash = await hashPassword("supersecret");
    console.log("Generated hash:", hash.substring(0, 50) + "...");

    console.log("Testing hash correct:", await verifyPassword("supersecret", hash));
    console.log("Testing hash incorrect:", await verifyPassword("wrong", hash));
})();
