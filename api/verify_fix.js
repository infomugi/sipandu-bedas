const crypto = require('node:crypto');

const pbkdf2Async = (password, salt, iterations, keylen, digest) => {
    return new Promise((resolve, reject) => {
        crypto.pbkdf2(password, salt, iterations, keylen, digest, (err, derivedKey) => {
            if (err) reject(err);
            else resolve(derivedKey);
        });
    });
};

const hashPassword = async (password) => {
    const salt = crypto.randomBytes(16).toString('hex');
    const iterations = 210000;
    const derivedKey = await pbkdf2Async(password, salt, iterations, 64, 'sha512');
    return `${salt}:${iterations}:${derivedKey.toString('hex')}`;
};

const verifyPassword = async (password, storedHash) => {
    const parts = storedHash.split(':');
    if (parts.length !== 3) {
        return { isValid: password === storedHash, isLegacy: true };
    }

    const [salt, iterationsStr, hash] = parts;
    const iterations = parseInt(iterationsStr, 10);
    const derivedKey = await pbkdf2Async(password, salt, iterations, 64, 'sha512');

    const storedHashBuffer = Buffer.from(hash, 'hex');
    const computedHashBuffer = Buffer.from(derivedKey.toString('hex'), 'hex');

    let isValid = false;
    if (storedHashBuffer.length === computedHashBuffer.length) {
        isValid = crypto.timingSafeEqual(storedHashBuffer, computedHashBuffer);
    }
    return { isValid, isLegacy: false };
};

(async () => {
    try {
        console.log('Testing password hashing and verification...');

        const pwd = 'mySecurePassword123!';

        // 1. Test hashing
        const hash = await hashPassword(pwd);
        console.log(`Generated hash format: ${hash.split(':')[0].length} chars salt : ${hash.split(':')[1]} iterations : ${hash.split(':')[2].length} chars hash`);

        if (hash.split(':').length !== 3) throw new Error('Invalid hash format');

        // 2. Test verify valid
        const res1 = await verifyPassword(pwd, hash);
        if (!res1.isValid || res1.isLegacy) throw new Error('Failed to verify valid hashed password');
        console.log('✅ Verify valid hashed password');

        // 3. Test verify invalid
        const res2 = await verifyPassword('wrong', hash);
        if (res2.isValid) throw new Error('Incorrectly verified invalid hashed password');
        console.log('✅ Reject invalid hashed password');

        // 4. Test legacy valid
        const legacyHash = pwd;
        const res3 = await verifyPassword(pwd, legacyHash);
        if (!res3.isValid || !res3.isLegacy) throw new Error('Failed to verify valid legacy password');
        console.log('✅ Verify valid legacy password');

        // 5. Test legacy invalid
        const res4 = await verifyPassword('wrong', legacyHash);
        if (res4.isValid) throw new Error('Incorrectly verified invalid legacy password');
        console.log('✅ Reject invalid legacy password');

        console.log('🎉 All tests passed successfully!');
    } catch (e) {
        console.error('❌ Test failed:', e);
        process.exit(1);
    }
})();
