const crypto = require('node:crypto');

const hashPassword = async (password) => {
    return new Promise((resolve, reject) => {
        const salt = crypto.randomBytes(16).toString('hex');
        crypto.pbkdf2(password, salt, 100000, 64, 'sha512', (err, derivedKey) => {
            if (err) return reject(err);
            resolve(`${salt}:${derivedKey.toString('hex')}`);
        });
    });
};

const comparePassword = async (password, storedHash) => {
    return new Promise((resolve, reject) => {
        if (!storedHash || typeof storedHash !== 'string') return resolve(false);
        if (storedHash.length === 161 && storedHash.charAt(32) === ':') {
            const [salt, key] = storedHash.split(':');
            crypto.pbkdf2(password, salt, 100000, 64, 'sha512', (err, derivedKey) => {
                if (err) return reject(err);
                try {
                    const keyBuffer = Buffer.from(key, 'hex');
                    if (keyBuffer.length !== derivedKey.length) return resolve(false);
                    resolve(crypto.timingSafeEqual(keyBuffer, derivedKey));
                } catch (e) {
                    resolve(false);
                }
            });
        } else {
            resolve(password === storedHash);
        }
    });
};

(async () => {
    const p1 = "mysecurepassword";
    const h1 = await hashPassword(p1);
    console.log("hash length:", h1.length);
    console.log("matches:", await comparePassword(p1, h1));
    console.log("fails:", await comparePassword("wrong", h1));

    // Legacy plaintext
    const p2 = "plaintext123";
    console.log("legacy matches:", await comparePassword(p2, "plaintext123"));
    console.log("legacy fails:", await comparePassword("wrong", "plaintext123"));
})();
